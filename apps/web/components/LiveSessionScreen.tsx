"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useState,
  useTransition,
} from "react";
import {
  AlertTriangle,
  ArrowDown,
  Clock,
  Flag,
  Minus,
  Plus,
  Play,
  SkipForward,
  Timer,
} from "@/components/pulse/icons";

import {
  recordLiveSession,
  type FinishState,
} from "@/app/sessions/[id]/live/actions";
import { deliverQueuedFinish } from "@/app/actions/outbox";
import {
  initLiveSession,
  liveSessionReducer,
  resolveLiveEntry,
  completionOutcome,
  progressPercent,
  currentUnit,
  currentSuperset,
  nextExercise,
  onDeckExercise,
  groupUnits,
  liveSetDomId,
  type LiveSessionState,
} from "@/lib/live-session";
import { mapFinishToLog } from "@/lib/live-session-mapper";
import {
  browserMintKey,
  decideFinishOutcome,
  finishAdvisory,
  stampWithFreshKey,
  FINISH_SAVE_FAILED_MESSAGE,
  type FinishAttempt,
} from "@/lib/live-session-finish";
import { buildOutboxEntry } from "@/lib/finish-outbox";
import { drainOutbox, enqueueFinish } from "@/lib/finish-outbox-sync";
import { useWakeLock } from "@/lib/use-wake-lock";
import type { Phase } from "@/lib/wake-lock";
import { LiveSessionSets } from "@/components/live-session-sets";
import { LiveWarmUpSuggestion } from "@/components/LiveWarmUpSuggestion";
import {
  readLiveSessionSlot,
  writeLiveSessionSlot,
  clearLiveSessionSlot,
} from "@/lib/live-session-storage";
import {
  durationSeconds,
  formatElapsed,
  resolveRestSeconds,
  restTargetEnd,
  adjustRestTargetEnd,
  REST_ADJUST_STEP_SECONDS,
} from "@/lib/live-timer";
import type { LoadKind } from "@/lib/load";
import type { WeightUnit } from "@/lib/weight-unit";
import type { WorkoutSession } from "@/lib/sessions-types";
import { ElapsedClock } from "@/components/pulse/elapsed-clock";
import { RestCountdown } from "@/components/pulse/rest-countdown";
import { PageHeader } from "@/components/pulse/page-header";
import { SectionHeader } from "@/components/pulse/section-header";
import { SegmentedBar } from "@/components/pulse/segmented-bar";
import { BackLink } from "@/components/pulse/back-link";
import { Alert } from "@/components/pulse/alert";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";

interface LiveSessionScreenProps {
  session: WorkoutSession;
  today: string;
  // The user's default rest-timer duration in whole seconds (issue #121), or null
  // when unset — then each set's rest falls back to the prescription's own value.
  defaultRestSeconds: number | null;
  // The user's Keep Screen Awake preference (issue #386 — ADR-0055), read server-side
  // from the Interface Preference. When on, the screen holds a best-effort Screen Wake
  // Lock through the `live` phase; off means no lock is ever acquired.
  keepScreenAwake: boolean;
  // The user's Weight Unit (issue #417), read server-side from the Interface Preference.
  // Every prescribed / previous Load pre-fills and displays in this unit, and the entered
  // Load is converted back to canonical kilograms when the finished Session is recorded.
  unit: WeightUnit;
}

// The screen's lifecycle phase is defined alongside the wake-lock decision it drives
// (lib/wake-lock), so the pure rule and this screen share one vocabulary. Decided on
// the first foreground from the persisted slot (issue #91 — F2·S6): `deciding` until
// the entry is resolved, then the running performance, a summary for an idle
// auto-ended session, or a block when a different unfinished session must be resumed
// or ended first.

// Runs a Session live and records it per set (issue #86 — F2·S1), surviving refresh
// and phone-lock via a single `localStorage` slot with resume, idle auto-end, and
// single-session enforcement (issue #91 — F2·S6). The pure engine (lib/live-session)
// holds the record being built and decides the entry; this screen is a thin shell
// that persists state, dispatches events, and reads the header derivations. On
// Finish it maps the state to the log payload and hands it to the server action.
export function LiveSessionScreen({
  session,
  today,
  defaultRestSeconds,
  keepScreenAwake,
  unit: weightUnit,
}: LiveSessionScreenProps) {
  const [state, dispatch] = useReducer(
    liveSessionReducer,
    session,
    // The engine's initializer projects each plan Load into the reader's Weight Unit, so it
    // is seeded with the unit rather than called bare by `useReducer` (#417). Named
    // `weightUnit` to avoid colliding with the live header's `unit` (a Session unit).
    (initial) => initLiveSession(initial, weightUnit),
  );
  // The signed-in Clerk account (issue #411 — ADR-0059). It scopes the persisted slot
  // to its owner: START stamps it, and the entry resolution below purges a slot owned
  // by another account rather than offering a cross-account resume. `isLoaded` gates
  // the decision so a not-yet-hydrated auth read never purges the user's own slot.
  const { userId, isLoaded: isAuthLoaded } = useAuth();
  // The normal finish records without navigating (ADR-0060), so the screen routes to
  // history itself once the write is acknowledged and the slot released.
  const router = useRouter();
  const [finishState, setFinishState] = useState<FinishState>({ error: null });
  const [pending, startTransition] = useTransition();
  // The lifecycle phase, plus the states the non-live phases render from: the
  // idle-ended performance for the summary, and the other unfinished session that
  // blocks starting this one.
  const [phase, setPhase] = useState<Phase>("deciding");
  const [summary, setSummary] = useState<LiveSessionState | null>(null);
  const [blockedExisting, setBlockedExisting] =
    useState<LiveSessionState | null>(null);
  // The rest countdown between sets (issue #89 — F2·S4). A stored target-end
  // timestamp — null when no rest is running. The countdown against it ticks inside
  // <RestCountdown>, which like <ElapsedClock> derives its face from wall-clock rather
  // than a decrementing counter, so a phone lock cannot corrupt it (ADR-0014). Neither
  // tick reaches this screen: see lib/use-second-tick. Purely client-side — rest is
  // never written to the record.
  const [restEndAt, setRestEndAt] = useState<number | null>(null);
  // Completed units the user has manually re-expanded to review. A completed unit
  // collapses to its one-line summary by default; its `unitIndex` here forces it back
  // open. Current and upcoming units are always expanded and never appear here.
  const [expandedUnits, setExpandedUnits] = useState<ReadonlySet<number>>(
    () => new Set(),
  );

  // Resolve what arriving at this live route does, from the single persisted slot
  // (ADR-0012). Runs once on the first foreground — the idle guard (ADR-0014) is
  // evaluated here, never on a background timer, so the user experiences "I came
  // back after 40 minutes and it had ended my workout" on return, not while away.
  // Begin this Session's performance: START stamps the instant Session Duration
  // measures from (not_started → in_progress) and the owner it belongs to (ADR-0059).
  // The single call site for every "start this Session fresh" path — a fresh slot, a
  // purged foreign slot, and ending a blocking session — so the owner and the finish
  // idempotency key are always stamped. The key is minted here (ADR-0060 — issue #412),
  // once per performance, so it is already in the first persisted slot; a finish that
  // fails and is retried resends this same key and the server dedupes it (issue #410).
  function startFresh(accountId: string | null) {
    dispatch({
      type: "START",
      now: Date.now(),
      accountId: accountId ?? undefined,
      idempotencyKey: browserMintKey(),
    });
    setPhase("live");
  }

  useEffect(() => {
    // Wait until Clerk has resolved the current user: the entry decision is
    // account-scoped (ADR-0059), and deciding against an unknown user would purge the
    // owner's own valid slot. The `deciding` placeholder holds until then.
    if (!isAuthLoaded) return;
    const currentAccountId = userId ?? null;
    const entry = resolveLiveEntry(
      readLiveSessionSlot(),
      session.id,
      Date.now(),
      currentAccountId,
    );
    switch (entry.kind) {
      case "purge":
        // The slot belongs to another account (or a legacy id-less slot): discard it
        // so it is never offered here, then start this Session fresh — the same
        // outcome as an empty slot (ADR-0059).
        clearLiveSessionSlot();
        startFresh(currentAccountId);
        break;
      case "start_fresh":
        startFresh(currentAccountId);
        break;
      case "resume":
        // Restore the persisted performance exactly — set table, current set, and
        // the timestamps backing the elapsed timer.
        dispatch({ type: "HYDRATE", state: entry.state });
        setPhase("live");
        break;
      case "auto_end":
        endIdleSession(entry.state);
        break;
      case "blocked":
        setBlockedExisting(entry.existing);
        setPhase("blocked");
        break;
    }
    // The entry is decided once, when auth first resolves; `session.id`/`today` are
    // stable and `userId` does not change without a remount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthLoaded]);

  // Persist every state change while the performance is live, so a refresh or lock
  // resumes exactly here. Non-live phases (summary/blocked) never write.
  useEffect(() => {
    if (phase === "live") writeLiveSessionSlot(state);
  }, [state, phase]);

  // Keep the screen on while the performance is live (issue #386 — ADR-0055). The
  // hook holds a best-effort Screen Wake Lock only in the `live` phase and only when
  // the preference is on; it re-acquires across a hide/show cycle and no-ops silently
  // where unsupported. It never touches the idle/duration model (ADR-0014).
  useWakeLock(phase, keepScreenAwake);

  // Adapt a finish server-action call into the FinishAttempt the pure decider reads
  // (lib/live-session-finish): an error envelope is a server-side failure, a
  // thrown/rejected call (offline, a dropped connection — the response never came back)
  // is `unreachable`, and a clean return is an acknowledged write. The effect-side shell
  // around the pure clear-or-retain decision.
  async function attemptFinish(
    call: () => Promise<FinishState>,
  ): Promise<FinishAttempt> {
    try {
      const result = await call();
      return result?.error
        ? { status: "error", message: result.error }
        : { status: "acknowledged" };
    } catch {
      return { status: "unreachable" };
    }
  }

  // Record an idle-auto-ended performance (ADR-0014) — shared by the initial auto-end
  // and the summary's manual Retry, so both resend the SAME idempotency key (the
  // finished state carries it). The slot is cleared only once the record is
  // acknowledged; a failed or unreachable POST keeps the key-stamped slot and surfaces
  // the error, so the user can retry (or the next foreground re-fires the auto-end)
  // without losing the sets or double-writing them (ADR-0060).
  function recordIdleFinish(finished: LiveSessionState) {
    const payload = mapFinishToLog(finished, today, weightUnit);
    if (!payload) {
      // No completed set to record — nothing to persist, so just drop the slot.
      clearLiveSessionSlot();
      return;
    }
    startTransition(async () => {
      const outcome = decideFinishOutcome(
        await attemptFinish(() => recordLiveSession(finished.sessionId, payload)),
      );
      if (outcome.kind === "clear") {
        clearLiveSessionSlot();
        setFinishState({ error: null });
        return;
      }
      setFinishState({ error: outcome.error });
    });
  }

  // Finalize an idle-expired performance as Incomplete (ADR-0014): key-stamp it, show a
  // summary instead of resuming, and record the completed sets (idle-excluded duration).
  function endIdleSession(stored: LiveSessionState) {
    const stamped = stampWithFreshKey(stored, browserMintKey);
    const finished = liveSessionReducer(stamped, { type: "FINISH" });
    setSummary(finished);
    setPhase("summary");
    // Persist the key-stamped (still-unfinished) slot before the write, so a failed
    // auto-end resumes and retries with the same key rather than minting a new one.
    writeLiveSessionSlot(stamped);
    recordIdleFinish(finished);
  }

  // End the other unfinished session that blocks this one: record it as-is (no work
  // discarded — ADR-0012), then start this Session fresh in place. The slot is
  // cleared only after an acknowledged record, so a failed or unreachable POST keeps
  // that session's work intact and the user stays on the block to retry. The finish
  // carries its idempotency key (ADR-0060), stamped onto the block's state and the
  // slot so a retry — even after a reload of this prompt — resends the same key.
  function handleEndExisting() {
    const existing = blockedExisting;
    if (!existing) return;
    const stamped = stampWithFreshKey(existing, browserMintKey);
    const finished = liveSessionReducer(stamped, { type: "FINISH" });
    const payload = mapFinishToLog(finished, today, weightUnit);
    setBlockedExisting(stamped);
    if (payload) writeLiveSessionSlot(stamped);
    startTransition(async () => {
      if (payload) {
        const outcome = decideFinishOutcome(
          await attemptFinish(() => recordLiveSession(existing.sessionId, payload)),
        );
        if (outcome.kind === "retain") {
          setFinishState({ error: outcome.error });
          return;
        }
      }
      clearLiveSessionSlot();
      setBlockedExisting(null);
      startFresh(userId ?? null);
    });
  }

  // When the running rest elapses, resume into the next set by clearing it — the
  // current-set pointer already moved on set completion, so the next set is simply
  // revealed once the countdown card disappears. The countdown itself decides when
  // that moment is (it is the thing counting), so this fires once per rest rather
  // than being re-tested every second.
  const endRest = useCallback(() => setRestEndAt(null), []);

  const percent = progressPercent(state);
  const unit = currentUnit(state);
  const superset = currentSuperset(state);
  // The sticky bar's two distinct look-aheads: "Next up" names the *on-deck* exercise
  // (the current-set pointer's) and its jump control scrolls straight to that set;
  // "Then" names the *following* distinct exercise. Splitting them removes the old
  // dual meaning of "Next up" (on-deck while resting, look-ahead otherwise).
  const onDeck = onDeckExercise(state);
  const following = nextExercise(state);
  // Memoized on the performance alone, so the set table's props keep their identities
  // across a re-render the record did not cause (skipping a rest, expanding a unit, a
  // finish going in flight) and the memoized list below can skip its whole subtree.
  const units = useMemo(() => groupUnits(state), [state]);
  // The DOM id of the current on-deck set row — the jump target. Null once every set
  // is attempted (the pointer has run off the end), when there is nothing to jump to.
  const currentDomId =
    state.currentIndex < state.sets.length
      ? liveSetDomId(state.sets[state.currentIndex])
      : null;
  const completedCount = state.sets.filter((s) => s.status === "completed").length;
  // What a finish right now would leave out (ADR-0089) — null when nothing is pending.
  // The copy lives in lib/live-session-finish so it is unit-tested, not asserted by eye.
  const advisory = finishAdvisory(state);

  // Scroll the current on-deck set into view — the sticky "Next up" line's action, so
  // the user can glance at the pinned timer and jump back to their place in one tap.
  function scrollToCurrent() {
    if (!currentDomId) return;
    document
      .getElementById(currentDomId)
      ?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  // Re-expand a collapsed completed unit to review its logged sets (which stay
  // read-only). Expansion lasts the rest of the performance — there is no re-collapse.
  // Memoized, like the three handlers below, because all four are props of the
  // memoized set table: a fresh arrow on any of them would defeat it every render.
  const expandUnit = useCallback((unitIndex: number) => {
    setExpandedUnits((prev) => {
      const next = new Set(prev);
      next.add(unitIndex);
      return next;
    });
  }, []);

  const handleCompleteSet = useCallback(
    (
      index: number,
      reps: number,
      loadKind: LoadKind,
      loadValue: string,
      rpe: number | null,
    ) => {
      const completedAt = Date.now();
      const set = state.sets[index];
      dispatch({
        type: "COMPLETE_SET",
        index,
        reps,
        loadKind,
        loadValue,
        rpe,
        now: completedAt,
      });
      // Auto-start a rest countdown, but only while sets remain, this set actually rests
      // after it, and it is the set the pointer sits on. A Superset rests only at the round
      // boundary (ADR-0023), so a set in the middle of a round (`restsAfter` false) flows
      // straight to its co-member; the engine also carries the rest to use (round-rest vs
      // the module's own), with the user's default taking precedence. The pointer condition
      // is what keeps a *re*-completion quiet (ADR-0089): correcting a set finished ten
      // minutes ago is a record edit, not the end of physical work, so it starts no rest —
      // and leaves a running one alone.
      const morePending = state.sets.some(
        (s, i) => i !== index && s.status === "pending",
      );
      if (morePending && set.restsAfter && index === state.currentIndex) {
        // A round boundary carries the Superset's own round-rest, which wins over the
        // global default (ADR-0023 — "the Superset owns its round-rest"); a solo set
        // still lets the user's global default take precedence.
        const rest = resolveRestSeconds(
          set.restSeconds,
          defaultRestSeconds,
          set.supersetGroup !== null,
        );
        setRestEndAt(restTargetEnd(completedAt, rest));
      }
    },
    [state, defaultRestSeconds],
  );

  // Reopen a completed set (ADR-0089): it returns to un-attempted with its entered
  // reps/load/effort retained, so the user corrects and completes it again. Nothing has
  // reached the server yet, so this is pure client state — the timestamp is passed
  // because a reopen is a real interaction and resets the idle clock (ADR-0014). Any
  // running rest is left alone: it is tracking the user's physical rest, not the record.
  const handleReopenSet = useCallback((index: number) => {
    dispatch({ type: "REOPEN_SET", index, now: Date.now() });
  }, []);

  // Leave the current set un-attempted and move the pointer on (ADR-0013 — finishing
  // with any skipped set records the performance Incomplete).
  const handleSkipSet = useCallback(() => dispatch({ type: "ADVANCE" }), []);

  // The `−15 / +15` controls shift the running rest's target-end; a shift never
  // banks time before now (see adjustRestTargetEnd).
  function adjustRest(deltaSeconds: number) {
    setRestEndAt((prev) =>
      prev === null ? prev : adjustRestTargetEnd(prev, deltaSeconds, Date.now()),
    );
  }

  function handleFinish() {
    // A finish is an immediately-real Logged Session whose delivery is in flight
    // (ADR-0060 — issue #413): it is queued in the durable IndexedDB outbox, not held in
    // the live slot. Reuse the key minted at START (or mint one for a slot written before
    // #412) so every delivery attempt resends the SAME key and the server dedupes it to
    // one Logged Session (issue #410).
    const stamped = stampWithFreshKey(state, browserMintKey);
    const payload = mapFinishToLog(stamped, today, weightUnit);
    const owner = stamped.accountId ?? userId ?? null;

    // No completed set — nothing to record. Release the slot and go.
    if (!payload) {
      clearLiveSessionSlot();
      router.push("/history");
      return;
    }

    // Persist the key-stamped slot before enqueuing, so an interrupted enqueue still
    // resumes and retries with the same key rather than losing the work.
    writeLiveSessionSlot(stamped);
    const entry = owner ? buildOutboxEntry(owner, session.id, payload) : null;

    startTransition(async () => {
      // Queue durably. Only once the record is safely in the outbox do we release the
      // live slot — which frees the one-Live-Session invariant so the user can start
      // their Next Session immediately while this finish is still queued (ADR-0060).
      const queued = entry !== null && (await enqueueFinish(entry));
      if (!queued) {
        // Couldn't persist on device — keep the slot and surface a retry rather than
        // dropping the record or implying a save that didn't happen.
        setFinishState({ error: FINISH_SAVE_FAILED_MESSAGE });
        return;
      }
      clearLiveSessionSlot();
      // Try to deliver right now; if offline, the entry stays queued and the app-scope
      // registrar drains it on the next online / foreground / restart. Fire-and-forget —
      // the finish is already real, so navigate without waiting on the network.
      void drainOutbox(owner, deliverQueuedFinish);
      router.push("/history");
    });
  }

  // Before the entry is resolved (SSR and the first client render), show a stable
  // placeholder — the resume-vs-auto-end decision needs `localStorage`, which is
  // client-only, so nothing performance-specific renders until the effect runs.
  if (phase === "deciding") {
    return (
      <section className="flex flex-col gap-6">
        <PageHeader
          overline="PULSE // LIVE"
          title={<span className="capitalize">{session.training_type}</span>}
        />
        <Card className="p-4">
          <p className="font-mono text-[13px] text-text-secondary">
            Preparing session…
          </p>
        </Card>
      </section>
    );
  }

  // A different unfinished session blocks starting this one (ADR-0012): resume it
  // or end it first — never silently supersede real work.
  if (phase === "blocked" && blockedExisting) {
    return (
      <BlockedPrompt
        session={session}
        existing={blockedExisting}
        error={finishState.error}
        pending={pending}
        onEndExisting={handleEndExisting}
      />
    );
  }

  // An idle-expired performance was auto-ended as Incomplete (ADR-0014): show a
  // summary of what was recorded rather than resuming.
  if (phase === "summary" && summary) {
    return (
      <IdleEndedSummary
        session={session}
        summary={summary}
        error={finishState.error}
        pending={pending}
        onRetry={() => recordIdleFinish(summary)}
      />
    );
  }

  return (
    <section className="flex flex-col gap-6">
      <PageHeader
        overline="PULSE // LIVE"
        title={<span className="capitalize">{session.training_type}</span>}
        action={
          <Badge variant="cyan">
            {superset
              ? `SUPERSET ${superset.label} · ROUND ${superset.round}/${superset.totalRounds}`
              : `EXERCISE ${unit.index}/${unit.total}`}
          </Badge>
        }
      />

      {/* The always-on bar: timer + overall progress + a "Next up" jump stay pinned
          beneath the app header while the set list scrolls, so the user never scrolls
          up to check the time or back down to find their place. While a rest is
          running it swaps the elapsed timer for the rest countdown and its controls
          (the moment the user is most likely looking away from the list). */}
      <div className="sticky top-14 z-20 -mx-6 flex flex-col gap-2.5 border-b border-border bg-base/95 px-6 py-3 backdrop-blur">
        {restEndAt !== null ? (
          // Wraps where the label and controls do not fit on one line: at 320px, and at 200% text.
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
            <span className="label-mono flex items-center gap-1.5 text-[11px] text-text-muted">
              <Timer className="h-3.5 w-3.5" aria-hidden />
              REST
            </span>
            <div className="ml-auto flex min-w-0 flex-wrap items-center justify-end gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => adjustRest(-REST_ADJUST_STEP_SECONDS)}
                aria-label={`Subtract ${REST_ADJUST_STEP_SECONDS} seconds of rest`}
              >
                <Minus className="h-3.5 w-3.5" />
                {REST_ADJUST_STEP_SECONDS}
              </Button>
              <span
                className="min-w-[3.5rem] text-center font-mono text-[20px] font-bold leading-none text-cyan"
                aria-label="Rest remaining"
              >
                <RestCountdown endAt={restEndAt} onElapsed={endRest} />
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => adjustRest(REST_ADJUST_STEP_SECONDS)}
                aria-label={`Add ${REST_ADJUST_STEP_SECONDS} seconds of rest`}
              >
                <Plus className="h-3.5 w-3.5" />
                {REST_ADJUST_STEP_SECONDS}
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={endRest}
                aria-label="Skip rest"
              >
                <SkipForward className="h-3.5 w-3.5" />
                Skip
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <span className="label-mono text-[11px] text-text-muted">
              PROGRESS
            </span>
            <span
              className="flex items-center gap-1.5 font-mono text-[13px] font-bold text-text-primary"
              aria-label="Elapsed time"
            >
              <Clock className="h-3.5 w-3.5 text-text-muted" aria-hidden />
              <ElapsedClock startedAt={state.startedAt} />
            </span>
          </div>
        )}
        <div className="flex items-center justify-between">
          <SegmentedBar value={percent / 100} className="flex-1" />
          <span className="ml-3 font-mono text-[13px] font-bold text-cyan">
            {percent}%
          </span>
        </div>
        {onDeck ? (
          <button
            type="button"
            onClick={scrollToCurrent}
            className="flex items-center justify-between gap-2 rounded-sm border border-border bg-surface px-3 py-2 text-left transition-colors hover:border-cyan"
            aria-label={`Jump to current exercise, ${onDeck}`}
          >
            <span className="min-w-0 break-words font-mono text-[12px] text-text-secondary">
              Next up: <span className="text-text-primary">{onDeck}</span>
            </span>
            <ArrowDown className="h-3.5 w-3.5 shrink-0 text-cyan" aria-hidden />
          </button>
        ) : null}
      </div>

      {finishState.error ? (
        <Alert announce tone="error">{finishState.error}</Alert>
      ) : null}

      <LiveWarmUpSuggestion session={session} state={state} unit={weightUnit} />

      {following ? (
        <p className="break-words font-mono text-[12px] text-text-secondary">
          Then: <span className="text-text-primary">{following}</span>
        </p>
      ) : null}

      <div className="flex flex-col gap-3">
        <SectionHeader meta={`${completedCount}/${state.sets.length} SETS`}>
          SETS
        </SectionHeader>
        <LiveSessionSets
          units={units}
          currentIndex={state.currentIndex}
          expandedUnits={expandedUnits}
          onExpandUnit={expandUnit}
          onCompleteSet={handleCompleteSet}
          onSkipSet={handleSkipSet}
          onReopenSet={handleReopenSet}
          isFinishing={pending}
          weightUnit={weightUnit}
        />
      </div>

      {advisory ? (
        // Only completed sets become Logged Sets, so anything still un-attempted —
        // skipped, or reopened and not yet redone — is dropped by the finish. Say so
        // before the user commits, without blocking a deliberate early finish (ADR-0089).
        // `announce` because the line appears in response to a skip or a reopen: a
        // screen-reader user learns the finish would now drop a set, politely (role=status).
        <Alert announce tone="info">
          {advisory}
        </Alert>
      ) : null}

      <Button
        type="button"
        onClick={handleFinish}
        disabled={pending}
        className="w-full"
      >
        <Flag className="h-4 w-4" />
        {pending ? "Finishing…" : "Finish session"}
      </Button>

      <BackLink href={`/sessions/${session.id}`}>Back to session</BackLink>
    </section>
  );
}

interface BlockedPromptProps {
  session: WorkoutSession;
  existing: LiveSessionState;
  error: string | null;
  pending: boolean;
  onEndExisting: () => void;
}

// The single-session guard (ADR-0012): another performance is unfinished, so
// starting this one is blocked. The user resumes that one or ends it first — its
// completed sets are recorded on End, never discarded.
function BlockedPrompt({
  session,
  existing,
  error,
  pending,
  onEndExisting,
}: BlockedPromptProps): React.JSX.Element {
  const completed = existing.sets.filter((s) => s.status === "completed").length;
  return (
    <section className="flex flex-col gap-6">
      <PageHeader
        overline="PULSE // LIVE"
        title={<span className="capitalize">{session.training_type}</span>}
        action={<Badge variant="magenta">BLOCKED</Badge>}
      />

      {error ? <Alert announce tone="error">{error}</Alert> : null}

      <Card className="flex flex-col gap-4 border-magenta/50 p-5">
        <span className="flex h-11 w-11 items-center justify-center rounded-sm bg-magenta-dim">
          <AlertTriangle className="h-5 w-5 text-magenta" aria-hidden />
        </span>
        <div className="flex flex-col gap-1.5">
          <h2 className="text-balance font-display text-lg font-semibold text-text-primary">
            Another session is in progress
          </h2>
          <p className="font-mono text-[13px] leading-relaxed text-text-muted">
            You have {completed} set{completed === 1 ? "" : "s"} recorded in an
            unfinished session. Resume it, or end it first — your completed sets
            are kept either way.
          </p>
        </div>
        <div className="flex flex-col gap-2.5">
          <Link
            href={`/sessions/${existing.sessionId}/live`}
            className={buttonVariants({ className: "w-full" })}
          >
            <Play className="h-4 w-4" />
            Resume current session
          </Link>
          <Button
            type="button"
            variant="secondary"
            onClick={onEndExisting}
            disabled={pending}
            className="w-full"
          >
            <Flag className="h-4 w-4" />
            {pending ? "Ending…" : "End it and start this one"}
          </Button>
        </div>
      </Card>

      <BackLink href={`/sessions/${session.id}`}>Back to session</BackLink>
    </section>
  );
}

interface IdleEndedSummaryProps {
  session: WorkoutSession;
  summary: LiveSessionState;
  error: string | null;
  pending: boolean;
  onRetry: () => void;
}

// The idle auto-end summary (ADR-0014): the user returned after >30 minutes, so
// the performance was finalized as Incomplete. The completed sets and the
// idle-excluded duration are what got recorded — shown here instead of resuming.
// When the record failed, the sets are still held on the device (ADR-0060): a Retry
// resends the same idempotency key, so the history link is withheld until it lands.
function IdleEndedSummary({
  session,
  summary,
  error,
  pending,
  onRetry,
}: IdleEndedSummaryProps): React.JSX.Element {
  const completed = summary.sets.filter((s) => s.status === "completed").length;
  const total = summary.sets.length;
  const duration = durationSeconds(summary.startedAt, summary.lastActivityAt);
  const outcome = completionOutcome(summary);

  return (
    <section className="flex flex-col gap-6">
      <PageHeader
        overline="PULSE // LIVE"
        title={<span className="capitalize">{session.training_type}</span>}
        action={
          <Badge variant={outcome === "incomplete" ? "magenta" : "cyan"}>
            {outcome === "incomplete" ? "INCOMPLETE" : "COMPLETED"}
          </Badge>
        }
      />

      {error ? <Alert announce tone="error">{error}</Alert> : null}

      <Card className="flex flex-col gap-4 p-5">
        <div className="flex flex-col gap-1.5">
          <h2 className="text-balance font-display text-lg font-semibold text-text-primary">
            Session ended after inactivity
          </h2>
          <p className="font-mono text-[13px] leading-relaxed text-text-muted">
            You were away for more than 30 minutes, so this session was ended and
            recorded as Incomplete. Your completed sets were saved — run the whole
            session again to advance your protocol.
          </p>
        </div>
        <div className="flex items-center justify-between border-t border-border pt-4">
          <span className="label-mono text-[11px] text-text-muted">SETS DONE</span>
          <span className="font-mono text-[13px] font-bold text-text-primary">
            {completed}/{total}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="label-mono text-[11px] text-text-muted">DURATION</span>
          <span className="flex items-center gap-1.5 font-mono text-[13px] font-bold text-text-primary">
            <Clock className="h-3.5 w-3.5 text-text-muted" aria-hidden />
            {duration === null ? "—" : formatElapsed(duration)}
          </span>
        </div>
      </Card>

      {error ? (
        // The record didn't land — keep the sets and offer a retry (the same key is
        // resent, so a duplicate is impossible). Don't route to history yet; it would
        // imply a save that hasn't happened.
        <Button type="button" onClick={onRetry} disabled={pending} className="w-full">
          <Flag className="h-4 w-4" />
          {pending ? "Saving…" : "Retry saving session"}
        </Button>
      ) : (
        <Link
          href="/history"
          className={buttonVariants({ className: "w-full" })}
        >
          View training history
        </Link>
      )}
      <BackLink href={`/sessions/${session.id}`}>Back to session</BackLink>
    </section>
  );
}
