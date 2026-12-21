import { ChartAccessibilityFixture } from "./chart-fixture";
import { seedSearchParams } from "./boundaries";
import { createRoot } from "react-dom/client";
import { useState } from "react";
import "./styles.css";
import "./fonts.css";
import { ProfileForm } from "@/components/ProfileForm";
import { SessionsLibrary } from "@/components/SessionsLibrary";
import { HistoryBrowser } from "@/components/HistoryBrowser";
import { HISTORY_WINDOW, toHistoryCard } from "@/lib/history-window";
import { ExerciseCatalogTaxonomy } from "@/components/ExerciseCatalogTaxonomy";
import { PlanHandAuthoredSessionForm } from "@/components/PlanHandAuthoredSessionForm";
import { AccountScopedLogForm } from "@/components/LogHandAuthoredSessionForm";
import { makePerformedSet, seededPlanRow } from "@/lib/hand-authored-draft";
import { LogSessionForm } from "@/components/LogSessionForm";
import { LiveSessionScreen } from "@/components/LiveSessionScreen";
import { AdhocLogForm } from "@/components/AdhocLogForm";
import { CorrectLogForm } from "@/components/CorrectLogForm";
import { correctionFieldsFromRecord } from "@/lib/log-correction";
import { GenerationProgress } from "@/components/GenerationProgress";
import { Skeleton } from "@/components/pulse/skeleton";
import { SyncStatusBanner } from "@/components/SyncStatusBanner";
import { NavigationGuardProvider } from "@/components/NavigationGuardProvider";
import { TabBar } from "@/components/pulse/tab-bar";
import { Sidebar } from "@/components/pulse/sidebar";
import { HomeColumns } from "@/components/pulse/home-columns";
import { AdminDashboardColumns } from "@/components/pulse/admin-dashboard-columns";
import { GeneratorKindBreakdown } from "@/components/pulse/generator-kind-breakdown";
import { DashboardTileGroups } from "@/components/pulse/dashboard-tiles";
import { NavRow } from "@/components/pulse/nav-row";
import { AppearanceSkinPublisher } from "@/components/AppearanceSkinPublisher";
import { adminDashboardView } from "@/lib/admin-dashboard-view";
import { NAV_FORWARD } from "@/lib/nav-direction";
import { Activity, Dumbbell } from "@/components/pulse/icons";
import { OperatorScoreboard } from "@/components/pulse/operator-scoreboard";
import { SessionHero } from "@/components/pulse/session-hero";
import { CalibrationControl } from "@/components/pulse/calibration-control";
import { TrainingRouteCard } from "@/components/pulse/training-route";
import { QuickActions } from "@/components/pulse/quick-actions";
import { LevelBadge } from "@/components/pulse/level-badge";
import { SectionHeader } from "@/components/pulse/section-header";
import { RecentRecords } from "@/components/pulse/recent-records";
import { homeReview } from "@/lib/home-review";
import { quickActions } from "@/lib/quick-actions";
import { Card } from "@/components/ui/card";
import { AtlasDrawer } from "@/components/analytics/atlas-drawer";
import { StrengthTrajectories } from "@/components/analytics/strength-trajectories";
import { toStrengthTrajectories } from "@/lib/strength-trajectories-view";
import { VolumeChart } from "@/components/pulse/volume-chart";
import { DistanceChart } from "@/components/pulse/distance-chart";
import { toVolumeRows } from "@/lib/volume-view";
import { toDistanceBars } from "@/lib/distance-view";
import { Alert } from "@/components/pulse/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SpecsPanel } from "@/components/exercise/specs-panel";
import { ProgressStoryCard } from "@/components/pulse/progress-story";
import { toProgressStoryView } from "@/lib/progress-story-view";
import { AdminExerciseBrowser } from "@/components/AdminExerciseBrowser";
import { GenerationCallList } from "@/components/GenerationCallList";
import { GenerationCallResults } from "@/components/GenerationCallResults";
import { GenerationCallFilterForm } from "@/components/GenerationCallFilterForm";
import { GenerationCallPager } from "@/components/GenerationCallPager";
import { toGenerationCallRowView } from "@/lib/admin-generation-calls-view";
import { GenerationCallDetailPanel } from "@/components/GenerationCallDetailPanel";
import { toGenerationCallDetailView } from "@/lib/admin-generation-call-detail-view";
import { LocalInstant } from "@/components/pulse/local-instant";
import { ConfirmDialog } from "@/components/pulse/confirm-dialog";
import { WarmUpPanel } from "@/components/WarmUpSuggestion";
import { LIVE_WARM_UP_ADD_LOCKED_NOTE } from "@/lib/live-warm-up";
import { WARM_UP_ADD_FALLBACK_ERROR } from "@/lib/warm-up-suggestion";
import { EquipmentSubstitutionSheet } from "@/components/EquipmentSubstitutionSheet";
import { SubstituteButton } from "@/components/SubstituteButton";
import { RestoreOriginalButton } from "@/components/RestoreOriginalButton";
import {
  EQUIPMENT_SUBSTITUTION_APPLY_FALLBACK_ERROR,
  EQUIPMENT_SUBSTITUTION_PREVIEW_FALLBACK_ERROR,
} from "@/lib/equipment-substitution";
import { SUBSTITUTE_EQUIPMENT_OPTIONS } from "@/lib/substitute-equipment";
import { restoreOriginalView } from "@/lib/restore-original-view";
import { ActionSheetPanel } from "@/components/pulse/action-sheet";
import { AiHandoffSheet } from "@/components/AiHandoffControl";
import { aiHandoff } from "@/lib/ai-handoff";
import { ActionSheetItemText, ActionSheetSeparator, actionSheetItemClass } from "@/components/pulse/action-sheet-item";
import { RenameSessionControl } from "@/components/RenameSessionControl";
import { ShareSessionControl } from "@/components/ShareSessionControl";
import { DuplicateButton } from "@/components/DuplicateButton";
import { DeleteSessionControl } from "@/components/DeleteSessionControl";
import { FavoriteSheetItem } from "@/components/FavoriteSheetItem";
import { SessionActionsSheet } from "@/components/SessionActionsSheet";
import { SessionDetailHeader } from "@/components/SessionDetailHeader";
import { submitDeleteSession } from "@/app/sessions/[id]/actions";
import { DELETE_DISABLED_HINT } from "@/lib/session-delete";
import { ArrowRight } from "@/components/pulse/icons";
import { BuildWorkoutLink, GenerateTrainingLaunchpad, LaunchLinkPair, LogPastWorkoutLink } from "@/components/pulse/generate-training-launchpad";
import { homeProtocolChoices, latestPrLine, operatorStatus } from "@/lib/home-view";
import { FitnessLevelStandings } from "@/components/pulse/fitness-level-standings";
import { toFitnessLevelRows } from "@/lib/fitness-level-standing";
import { ProtocolsIndex } from "@/components/ProtocolsIndex";
import { NewProtocolChoices } from "@/components/NewProtocolChoices";
import { CuratedProtocolPicker } from "@/components/CuratedProtocolPicker";
import { CuratedAdoptForm } from "@/components/CuratedAdoptForm";
import { CuratedNotice } from "@/components/CuratedNotice";
import { AdoptedSetAsideNote } from "@/components/AdoptedSetAsideNote";
import {
  adoptFormDefaults,
  curatedCaveat,
  curatedLoggedSetNotice,
  curatedProtocolRow,
  curatedSetAsideNotice,
  newProtocolChoices,
  type CuratedProtocolSummary,
} from "@/lib/curated-protocol-view";
import {
  curatedPlanView,
  defaultFormSnapshot,
  type CuratedPlanPrescription,
} from "@/lib/curated-plan-preview";
import { TrainingPassport } from "@/components/pulse/training-passport";
import { AvatarPicker } from "@/components/AvatarPicker";
import { toPassport, toStampDetail } from "@/lib/passport-view";
import { StampDetailBody } from "@/components/pulse/stamp-detail";
import { PageHeader } from "@/components/pulse/page-header";
import { Avatar } from "@/components/pulse/avatar";
import { DEFAULT_AVATAR_ID, DEFAULT_AVATAR_UNIVERSE, avatarArt } from "@/lib/avatar/avatar-art";
import type { AvatarCatalog } from "@/lib/avatar/avatar-picker";
import { profileAvatar } from "@/lib/avatar/profile-avatar";
import { ProfileAvatar } from "@/components/pulse/profile-avatar";
import { AvatarUniversePublisher } from "@/components/AvatarUniversePublisher";
import { BackLink } from "@/components/pulse/back-link";
import type { Achievement } from "@/lib/profile-progress-types";
import { SetAsideNote } from "@/components/SetAsideNote";
import { BasedOnNote } from "@/components/BasedOnNote";
import { protocolsIndex, type LiveSessionContext } from "@/lib/protocols-index";
import { adminExerciseRows, auditEntry, exerciseDetail, generationCallDetails, generationCallFilters, generationCallPager, generationCallRows, exerciseNames, exercises, history, historyIndex, liveWorkout, personalRecords, prescriptions, profile, progressStory, protocolIndexEntries, protocolProgress, sessions, substitutionOutcomes, blockedRows, taxonomy, volumePoints, warmUpSuggestion, workout } from "./fixtures";

const params = new URLSearchParams(location.search);
if (params.get("fonts") === "fontsource") {
  await import("./fonts-fontsource.css");
}
const journey = params.get("journey") ?? "profile";
const skin = params.get("skin") ?? "pulse";
const mode = params.get("mode") ?? "dark";
document.documentElement.dataset.skin = skin;
if (mode !== "system") document.documentElement.dataset.mode = mode;
const count = Math.min(10000, Math.max(0, Number(params.get("count") ?? 2)));
// The page URL `HistoryBrowser` seeds its filters from, as the real `/history?month=…` link
// would carry it. Every synthetic record is performed on 2026-09-01 (`fixtures.ts`).
// The facet rail with two facets active (ADR-0139): on a phone, the collapsed rail's tokens.
if (journey === "history-filtered") {
  seedSearchParams({ type: "strength", exercise: exerciseNames[0] });
}
// My Sessions' facet rail with one facet of each kind active (ADR-0141): the collapsed
// rail's tokens on a phone, the rail beside the cards on a desktop.
if (journey === "sessions-filtered") {
  seedSearchParams({ query: "strength", favorite: "1", type: "strength", exercise: "Romanian Deadlift" });
}
if (journey === "history-month") {
  seedSearchParams({ month: "2026-09", day: "2026-09-01" });
}

function Analytics() {
  const [open, setOpen] = useState(false);
  return <><VolumeChart rows={toVolumeRows(Array.from({ length: 20 }, (_, i) => ({ date: `2026-09-${String(i + 1).padStart(2, "0")}`, volume_kg: (i + 1) * 100 })), "kg")} />
    <DistanceChart rows={toDistanceBars(Array.from({ length: 12 }, (_, i) => ({ week: `2026-07-${String(i + 1).padStart(2, "0")}`, km: i + 1 })))} />
    {/* Strength Analytics' exercise cards, each with its Progress Story at its widest (ADR-0127). */}
    <StrengthTrajectories tiles={toStrengthTrajectories(exerciseNames.map((exercise, i) => ({ exercise_id: i + 1, exercise,
      series: Array.from({ length: 8 }, (_, j) => ({ date: `2026-09-${String(j + 1).padStart(2, "0")}`, estimated_1rm: 100.5 + j * 2.5 })),
      story: progressStory })), "kg")} />
    <Button onClick={() => setOpen(true)}>Open muscle details</Button>
    <AtlasDrawer onClose={() => setOpen(false)} weeksLabel="last 8 weeks" region={open ? {
      muscle: "Quadriceps", group: "Legs", covered: true, stateLabel: "Trained", sets: 1000,
      intensity: 1, ariaLabel: "Quadriceps", contributingExercises: Array.from({ length: 100 }, (_, i) => ({ name: `${exerciseNames[i % 2]} ${i}`, sets: 10 })),
    } : null} /></>;
}

function ContrastSamples() {
  return <><div className="flex flex-col gap-4">{["base", "surface", "elevated"].map(surface =>
    <div key={surface} data-surface={surface} style={{ background: `var(--color-${surface})` }} className="p-4">
      {["primary", "secondary", "muted"].map(rung => <p key={rung} data-rung={rung} style={{ color: `var(--color-text-${rung})` }} className="label-mono text-[10px]">{surface} {rung}</p>)}
      {["cyan", "blue", "violet", "magenta", "amber", "green"].map(accent => <div key={accent}>
        <p style={{ color: `var(--color-${accent})` }} className="text-sm">{surface} {accent} flat</p>
        {accent !== "blue" && <p style={{ color: `var(--color-${accent})`, background: `var(--color-${accent}-dim)` }} className="text-sm">{surface} {accent} tint</p>}
      </div>)}
      <Badge variant="muted">Metadata</Badge><Button>Continue</Button><Button disabled>Disabled</Button>
      <Alert tone="error">Error feedback</Alert>
    </div>)}</div></>;
}

// Home at the shell's wide width (ADR-0088). Mounted through the *same* `HomeColumns` the real
// page uses, so this measures Home's layout rather than a copy that would drift; the review
// column's blocks come from the same `homeReview` view-model over synthetic analytics data.
// The journey's root carries `data-shell="wide"`, making it the one case in the sweep that
// exercises the wide content column rather than only the wide frame.
const operatorLevel = { level: 7, xp_into_level: 200, xp_span_of_level: 800, xp_to_next: 600 };

const homeStatus = operatorStatus({ xp: 4200, level: operatorLevel, streak: 3 });
const homeScoreboard = {
  streak: homeStatus.streak,
  streakCaption: homeStatus.streakCaption,
  streakPips: homeStatus.streakPips,
  latestPr: latestPrLine({
    exercise_id: 1, exercise: "W".repeat(120), estimated_1rm: 142, date: "2026-09-28",
    reps: 3, is_bodyweight: false, added_kg: null,
  }, "kg"),
  latestPrHref: "/exercises/1",
};

function Home() {
  const review = homeReview(
    { success: true, data: {
      range: "30d", available_ranges: ["30d"], sessions: 12, active_days: 9, total_sets: 120,
      muscle_distribution: [], recent_records: personalRecords, new_prs: 3,
      volume: { points: volumePoints, coverage: 78, delta: 12 },
      distance: { weeks: [], delta: null, has_distance: false },
      coverage: { weeks: 8, groups: [], unclassified_present: false, unclassified_sets: 0,
        muscles: { items: [], unclassified_present: false, unclassified_volume: 0 } },
    } },
    "kg",
  );
  return (
    <div data-shell="wide" className="flex flex-col gap-7">
      <HomeColumns
        main={<>
          <SessionHero protocol={protocolProgress} />
          {/* The Calibration control (ADR-0111), mounted in *both* of its states, because the
              rail is the one that renders prose: at the authored pitch the card is a label plus
              two single-word buttons, while at the rail it adds a multi-sentence note and a
              third button — the shape that actually stresses 320px and 200% text. A surface
              only one of whose states is rendered here is only half measured, which is the
              lesson the `confirm` journey records. */}
          <Card className="p-5">
            <CalibrationControl protocol={protocolProgress} />
          </Card>
          <Card className="p-5">
            <CalibrationControl protocol={{ ...protocolProgress, calibration: -3 }} />
          </Card>
          <TrainingRouteCard protocol={protocolProgress} />
          <QuickActions actions={quickActions({
            readiness: "READY", current_protocol: protocolProgress,
            gamification: { xp: 4200, level: operatorLevel, streak: 3 }, latest_pr: null,
          })} />
          {review.volume ? (
            <div className="hidden flex-col gap-4 lg:flex">
              <SectionHeader>TOTAL VOLUME</SectionHeader>
              <Card className="flex flex-col gap-4 p-6">
                <VolumeChart rows={review.volume.rows} />
                <p className="label-mono text-[11px] text-text-muted">{review.volume.coverageCaption}</p>
              </Card>
            </div>
          ) : null}
          {review.records ? (
            <div className="hidden lg:block">
              <RecentRecords rows={review.records.rows} teaser={review.records.teaser} />
            </div>
          ) : null}
        </>}
        rail={<>
          <SectionHeader>OPERATOR STATUS</SectionHeader>
          <LevelBadge xp={4200} level={operatorLevel} />
          {/* The Streak and Latest PR scoreboard, its PR half at its worst: an authored
              Exercise name of 120 unbroken characters inside half of a 320px rail. */}
          <OperatorScoreboard {...homeScoreboard} />
        </>}
      />
    </div>
  );
}

// The admin home as a dashboard (ADR-0142), mounted through the *same* `AdminDashboardColumns`
// and `DashboardTileGroups` the real page uses, with tiles from the same view-model over the
// synthetic catalog figures. Its root carries `data-shell="wide"` like the page's, and `wide.mjs`
// fails the journey if it ever stops opting in. Five-digit counts are the widest tile values a
// bounded catalog plausibly reaches. Below `lg:` the tile row is hidden, so `reflow.mjs`
// measures that the phone page is still the two publishers over the two nav rows.
function AdminHome() {
  const dashboard = adminDashboardView({
    completeness: { success: true, data: { stub: 12345, listable: 23456, enriched: 34567, total: 70368 }, error: null },
    // The retired total rides on `meta.total` of a one-row page; five digits is the widest tile.
    retired: { success: true, data: adminExerciseRows.slice(0, 1), error: null, meta: { total: 12345 } },
    // The widest AI figures (#769): a five-digit call count, a one-decimal rate, compact token
    // sums with an "unreported" footnote, and a latency in seconds.
    generationCalls: {
      success: true,
      data: {
        total_calls: 12345,
        by_outcome: { success: 11111, error: 1234 },
        by_generator_kind: { session: 5000, protocol: 3000, regeneration: 2000, substitute: 1000, "muscle-emphasis": 1000, "exercise-enrichment": 345, "warm-up": 0 },
        input_tokens: 987_654_321,
        output_tokens: 123_456_789,
        unreported_usage_calls: 1234,
        median_latency_ms: 12345,
        window_days: 3,
      },
      error: null,
    },
  });
  return (
    <div data-shell="wide" className="flex flex-col gap-6">
      <AdminDashboardColumns
        tiles={<DashboardTileGroups groups={dashboard.groups} />}
        publishing={<>
          <div className="flex flex-col gap-4">
            <SectionHeader>ACTIVE SKIN</SectionHeader>
            <Card className="p-4"><AppearanceSkinPublisher activeSkin="pulse" /></Card>
          </div>
          <div className="flex flex-col gap-4">
            <SectionHeader>AVATAR UNIVERSE</SectionHeader>
            <Card className="p-4"><AvatarUniversePublisher activeUniverse="realm" /></Card>
          </div>
        </>}
        operations={<>
          <div className="flex flex-col gap-4">
            <SectionHeader>CATALOG</SectionHeader>
            <Card className="p-0"><NavRow icon={Dumbbell} label="Exercise catalog" href="/admin/exercises" direction={NAV_FORWARD} value="BROWSE" accent="cyan" /></Card>
          </div>
          <div className="flex flex-col gap-4">
            <SectionHeader>AI</SectionHeader>
            <Card className="p-0"><NavRow icon={Activity} label="AI audit log" href="/admin/ai-audit-log" direction={NAV_FORWARD} value="3 DAYS" accent="cyan" /></Card>
          </div>
          <GeneratorKindBreakdown kinds={dashboard.generatorKinds} />
        </>}
      />
    </div>
  );
}

// The two admin surfaces this change touched, in one journey. The audit trail's row markup
// lives in a Server Component page, so the row is replicated here from its classes rather than
// imported — what is measured is `LocalInstant`'s own text, which is the longest thing in it.
function AdminAudit() {
  return <div className="flex flex-col gap-8">
    {/* The Avatar Universe switch (ADR-0137): three universes, each previewed by its eight
        28px portraits in a wrapping row, so 320px and 200% text measure the widest cast. */}
    <div className="flex flex-col gap-4">
      <SectionHeader>Avatar Universe</SectionHeader>
      <AvatarUniversePublisher activeUniverse="realm" />
    </div>
    {/* The catalog browser moved to its own `admin-catalog` journey (#772): it now opts into
        the wide column, and mounted here it would widen every other admin surface with it. */}
    <div className="flex flex-col gap-4">
      <SectionHeader meta="1 change">Audit trail</SectionHeader>
      <ul className="flex flex-col gap-2">
        <li className="flex flex-col gap-1 rounded-sm border border-border bg-surface px-3.5 py-2.5 font-mono text-[13px] sm:flex-row sm:items-center sm:justify-between">
          <span className="text-text-primary">Provenance: AI-generated → Curated</span>
          <span className="text-[11px] text-text-muted">{auditEntry.actor} &middot; <LocalInstant iso={auditEntry.createdAt} /></span>
        </li>
      </ul>
    </div>
    {/* The AI audit log's call cards (issue #730): a Server Component page, so the list is
        mounted here from the same view-model the page maps through. Its filters and pager
        (issue #732) are mounted with every filter set, the longest user id and a middle page,
        so the widest state of each control is the one measured. */}
    <div className="flex flex-col gap-4">
      <SectionHeader>AI audit log</SectionHeader>
      <GenerationCallFilterForm filters={generationCallFilters} isFiltered />
      <GenerationCallList calls={generationCallRows.map(toGenerationCallRowView)} isFiltered />
      <GenerationCallPager pager={generationCallPager} />
    </div>
    {/* A call's detail (issue #731): also a Server Component page, mounted the same way. */}
    {generationCallDetails.map(detail => (
      <GenerationCallDetailPanel key={detail.id} detail={toGenerationCallDetailView(detail)} />
    ))}
  </div>;
}

// The AI audit log page converted to the wide column (issue #771, ADR-0088). The page is a
// Server Component, so its section is rebuilt here around the *same* `GenerationCallResults`
// switch it renders: the card list below `lg:`, the table from `lg:`. Every filter is set and
// the pager sits on a middle page, so the widest state of each control is measured; the rows
// carry the longest user id, the longest model slug and an unreported-usage call.
function AiAuditLogSurface() {
  return (
    <section data-shell="wide" className="flex flex-col gap-6">
      <PageHeader overline="PULSE // ADMIN" title="AI audit log" />
      <GenerationCallFilterForm filters={generationCallFilters} isFiltered />
      <GenerationCallResults calls={generationCallRows.map(toGenerationCallRowView)} isFiltered />
      <GenerationCallPager pager={generationCallPager} />
      <BackLink href="/admin">Back to admin</BackLink>
    </section>
  );
}

// The themed confirmation that replaced `window.confirm` at the destructive actions (ADR-0098).
// It is `fixed inset-0` and renders only while mounted, so no other journey ever shows one — and
// an unrendered surface is an unmeasured one, whatever the static guards say (ADR-0088). The copy
// is the longest of them in each slot: the Protocol Delete's title (#639) names the Protocol, here
// the unbroken authored name, and the admin delete's two-line consequence is the longest message.
// The message's tail names a Protocol as the retired supersede warning did (ADR-0125), kept as
// the longest Protocol label a message has carried.
function ConfirmSurface() {
  return <ConfirmDialog
    title={`Delete \u201C${"W".repeat(120)}\u201D?`}
    message={'This cannot be undone. The movement is removed from the shared catalog outright, not retired. You\u2019re partway through \u201CPosterior Chain Rebuild \u2014 Weeks 1\u20134\u201D.'}
    confirmLabel="Delete permanently"
    cancelLabel="Keep current"
    onConfirm={() => {}}
    onCancel={() => {}}
  />;
}

// The Warm-up Suggestion panel (ADR-0144) past its button, which only an AI round trip reaches,
// so no other journey renders it. `warm-up` is the preview at its widest: six drills, a Replace
// that failed (its error under the actions), and the Live Session's lock note — every line the
// panel can show at once. `warm-up-replace` is the same preview with its Replace confirmation
// open, the real `ConfirmDialog` in the real panel (#782); the `confirm` journey's copy is longer
// in every slot, so that journey still bounds this dialog's text.
function WarmUpSurface({ confirming }: { confirming: boolean }) {
  return <WarmUpPanel
    sessionId={1}
    button={{ visible: true, label: "Replace warm-up", disabled: false, offlineNote: null }}
    online
    unit="kg"
    addLockedNote={confirming ? null : LIVE_WARM_UP_ADD_LOCKED_NOTE}
    initialState={confirming
      ? { status: "confirmingReplace", suggestion: warmUpSuggestion }
      : { status: "addError", suggestion: warmUpSuggestion, message: WARM_UP_ADD_FALLBACK_ERROR }}
  />;
}

// Equipment Substitution (ADR-0143) past its button: each step of the Missing equipment? sheet
// is reached only through a click and a preview or apply round trip, the single Substitute's
// picker only through a click, and Restore only once a Session holds a substitute, so no other
// journey renders them. Every step is at its widest: the picker with every chip ticked (the
// longest "Using:" line) and a failed preview; the preview with a row unticked and a failed
// apply; the outcome with a flagged row; then the open Substitute picker and Restore naming the
// longer fixture name.
function SubstitutionSurface() {
  const everything = [...SUBSTITUTE_EQUIPMENT_OPTIONS];
  return <div className="flex flex-col gap-6">
    <EquipmentSubstitutionSheet sessionId={1} showSubstitute defaultEquipment={everything}
      initialState={{ step: "picking", equipment: everything, error: EQUIPMENT_SUBSTITUTION_PREVIEW_FALLBACK_ERROR }} />
    <EquipmentSubstitutionSheet sessionId={1} showSubstitute defaultEquipment={everything}
      initialState={{ step: "preview", equipment: everything, rows: blockedRows, deselected: [2], error: EQUIPMENT_SUBSTITUTION_APPLY_FALLBACK_ERROR }} />
    <EquipmentSubstitutionSheet sessionId={1} showSubstitute defaultEquipment={everything}
      initialState={{ step: "outcome", rows: blockedRows, session: workout, outcomes: substitutionOutcomes }} />
    <SubstituteButton sessionId={1} position={0} defaultEquipment={everything} initialOpen />
    <RestoreOriginalButton sessionId={1} position={0}
      view={restoreOriginalView({ prescribed_original: { exercise_name: exerciseNames[1] } }, { canSubstitute: true })} />
  </div>;
}

// The action sheet that replaced the ⋯ More / ⋯ Actions disclosure (ADR-0113). It renders only
// while open, so — like `confirm` — no other journey ever shows one. The case is the worst of both
// call sites at once: the Session detail's six actions (Favorite first, ADR-0133), Delete disabled so its row carries the
// longest description, under the longest title a sheet carries — a My Sessions row's authored
// name, which in the default fixture is 120 unbroken characters.
function SheetSurface() {
  return <ActionSheetPanel title={sessions[1].display_name} onClose={() => {}}>
    <FavoriteSheetItem isFavorite onToggle={() => {}} pending={false} />
    <RenameSessionControl sessionId={1} displayName={sessions[1].display_name} isUserNamed editValue={sessions[1].display_name} />
    <ShareSessionControl sessionId={1} />
    <DuplicateButton sessionId={1} />
    <a href="/sessions/new" className={actionSheetItemClass()}>
      <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
      <ActionSheetItemText label="Generate another" description="Ask for a new standalone session" />
    </a>
    <ActionSheetSeparator />
    <DeleteSessionControl sessionId={1} action={submitDeleteSession} disabledHint={DELETE_DISABLED_HINT} />
  </ActionSheetPanel>;
}

// The Session detail's header (ADR-0133): the ⋯ rides the overline's line so the title runs the
// full width, and a favorited Session shows the Glow Edge on its sigil and a FAVORITE chip leading
// the meta line. The page is a Server Component, so no other journey renders it. The worst case:
// favorited, with a byline, under a My Sessions row's authored name as the title — 120 unbroken
// characters in the default fixture.
function SessionHeaderSurface() {
  const name = sessions[1].display_name;
  return <div className="flex flex-col gap-7">
    <SessionDetailHeader
      session={{ ...workout, name }}
      displayName={name}
      authorView={{ byline: "by Synthetic author", displayName: "Synthetic author", isNamed: true, showByline: true }}
      isFavorite
      menu={<SessionActionsSheet sessionId={workout.id} isFavorite>{null}</SessionActionsSheet>}
    />
  </div>;
}

// The AI Hand-off sheet (ADR-0132), a modal like `sheet`, so no other journey mounts it. The
// record is the worst case for wrapping: an ended-early session whose exercise name and Set Note
// are long, beside every mark a set line can carry (warm-up, a bodyweight Load with the body
// weight it needs, an Effort), for a user with a Sensitive Constraint, so the caveat and the
// level line render too.
function HandoffSurface() {
  const record = history(1)[0];
  const handoff = aiHandoff({
    unit: "kg",
    profile: { fitness_levels: { [record.training_type]: 6 }, is_sensitive: true },
    record: {
      ...record,
      completion_outcome: "incomplete",
      duration_seconds: 3725,
      logged_sets: [
        { ...record.logged_sets[0], exercise_name: "W".repeat(120), set_type: "warm_up" },
        { ...record.logged_sets[0], position: 2, body_weight_kg: 81.5,
          load: { kind: "bodyweight", text: "bodyweight + 12.5 kg", added_kg: 12.5 },
          effort: { scale: "rir", value: 1 },
          note: "Left knee twinged on the way down, so I shortened the range for the last few reps." },
      ],
    },
  });
  return <AiHandoffSheet handoff={handoff} onClose={() => {}} />;
}

// Both of the launchpad's compositions, in one capture (ADR-0109): the TRAIN tab's four cards —
// Build and Log side by side in a `LaunchLinkPair`, as on Home's quick-action row —
// above the Home empty state, both before and after a Curated Protocol is released (issue #690,
// ADR-0130). Neither was in any journey — the `home` journey mounts the
// *protocol-present* path, so the empty state's launchpad never rendered either — and this is a
// stack of full-width buttons whose labels are authored sentences, the shape a doubled root font
// is most likely to push past a 320px viewport. It does not: the labels wrap (142px chips at 200%
// text, document still 320) — but at that size a wrapped label needs 103px inside `h-11`'s fixed
// 88px box, which this harness does not gate and `creation` has always shown too (ADR-0109).
function LaunchpadSurface() {
  return <div className="flex flex-col gap-6">
    <GenerateTrainingLaunchpad eyebrow="TRAIN // START SOMETHING NEW" from="/train">
      <LaunchLinkPair>
        <BuildWorkoutLink />
        <LogPastWorkoutLink />
      </LaunchLinkPair>
    </GenerateTrainingLaunchpad>
    <GenerateTrainingLaunchpad eyebrow="GET STARTED // NO ACTIVE PROTOCOL" from="/dashboard" />
    <GenerateTrainingLaunchpad
      eyebrow="GET STARTED // NO ACTIVE PROTOCOL"
      from="/dashboard"
      protocolChoices={homeProtocolChoices(null, { success: true, data: [{}] })}
    />
  </div>;
}

// The Profile view's Fitness Level section (ADR-0112): Declared read against Effective, per
// Training Type. Nothing on the Profile *view* page had ever been in a journey — `profile`
// mounts the edit form — so this is the harness's first look at it. Both of the section's
// states are in one mount, because the rows differ by construction: strength has earned
// notches (the accented reading plus the longer sentence), yoga reads at exactly its declared
// level (the equal case, which is stated rather than blank), and the third row is a long label.
//
// That third row is a robustness probe, not a vocabulary claim: the Training Type set is
// curated and fixed (GLOSSARY §Training Type), and the API validates a declared level's *range*
// but not its key, so an over-long type is reachable from response data and unreachable from
// the form. It is here because it is the only thing on this surface that can stress the row's
// `min-w-0 break-words` pairing (ADR-0085) — the curated five are all one short word.
//
// The Profile view's top section (#749) mounts above it: the user's Avatar drawn large with its
// character name, the Dwarf Lifter's being the widest, so the figure and the name share a row
// at 320px and 200% text, and the card must hold 26rem inside the wide frame.
function FitnessLevelSurface() {
  return <div className="flex flex-col gap-6">
    <ProfileAvatar avatar={profileAvatar("dwarf-lifter", AUDIT_AVATAR_CATALOG, DEFAULT_AVATAR_UNIVERSE)} />
    <FitnessLevelStandings rows={toFitnessLevelRows([
      { training_type: "strength", declared: 6, effective: 10 },
      { training_type: "yoga", declared: 2, effective: 2 },
      { training_type: "handstand and tumbling conditioning", declared: 4, effective: 5 },
    ])} />
  </div>;
}

// The shipped Avatar catalog as GET /api/avatars serves it to a brand-new user.
const AUDIT_AVATAR_CATALOG: AvatarCatalog = {
  operator_level: 1,
  universe: "realm",
  avatars: [
    { id: "novice", name: "Novice", unlock_level: 1, unlocked: true, current_level: 1 },
    { id: "dwarf-lifter", name: "Dwarf Lifter", unlock_level: 1, unlocked: true, current_level: 1 },
    { id: "elf-ranger", name: "Elf Ranger", unlock_level: 1, unlocked: true, current_level: 1 },
    { id: "monk", name: "Monk", unlock_level: 3, unlocked: false, current_level: 1 },
    { id: "barbarian", name: "Barbarian", unlock_level: 5, unlocked: false, current_level: 1 },
    { id: "valkyrie", name: "Valkyrie", unlock_level: 8, unlocked: false, current_level: 1 },
    { id: "paladin", name: "Paladin", unlock_level: 12, unlocked: false, current_level: 1 },
    { id: "titan", name: "Titan", unlock_level: 20, unlocked: false, current_level: 1 },
  ],
};

// The Avatar picker (ADR-0136) over the shipped catalog, with the Dwarf Lifter chosen: its name
// is the widest of the free three, and the grid's two columns at 320px are what 200% text
// crowds. The earned five render locked, as dimmed silhouettes with their "LVL 1 / N" progress.
function AvatarSurface() {
  return <AvatarPicker currentAvatarId="dwarf-lifter" catalog={AUDIT_AVATAR_CATALOG} />;
}

// The Training Passport (ADR-0126) over the real catalog: four Stamps earned across two years,
// the 4-Week Streak as the next milestone (its "best run" copy is the longest progress label),
// and three Achievements under "More to earn". The disclosure renders its list only while open,
// so `passport` measures it closed and `passport-open` open; a state no journey mounts is
// unmeasured. The Profile summary is the same `PassportStamps` and `NextMilestone`, so it is
// covered by the first two sections here. `passport-empty` is a brand-new user's: the empty
// state with its link Home, and the First Session as the next milestone at 0/1 (#651).
const passportAchievements: Achievement[] = [
  { id: "sessions-1", name: "First Session", criteria: "Log your first Session", unlocked: true, current: 31, target: 1, unlocked_on: "2025-10-20", unlocked_by_session_id: 7 },
  { id: "sessions-5", name: "5 Sessions", criteria: "Log 5 Sessions", unlocked: true, current: 31, target: 5, unlocked_on: "2025-11-14", unlocked_by_session_id: 7 },
  { id: "sessions-25", name: "25 Sessions", criteria: "Log 25 Sessions", unlocked: true, current: 31, target: 25, unlocked_on: "2026-08-02", unlocked_by_session_id: 7 },
  { id: "sessions-100", name: "100 Sessions", criteria: "Log 100 Sessions", unlocked: false, current: 31, target: 100, unlocked_on: null, unlocked_by_session_id: null },
  { id: "streak-4", name: "4-Week Streak", criteria: "Train 4 weeks in a row", unlocked: false, current: 3, target: 4, unlocked_on: null, unlocked_by_session_id: null },
  { id: "streak-12", name: "12-Week Streak", criteria: "Train 12 weeks in a row", unlocked: false, current: 3, target: 12, unlocked_on: null, unlocked_by_session_id: null },
  { id: "muscle-all", name: "Full Coverage", criteria: "Train all six Muscle Groups", unlocked: false, current: 4, target: 6, unlocked_on: null, unlocked_by_session_id: null },
  { id: "first-pr", name: "First Record", criteria: "Set your first Personal Record", unlocked: true, current: 1, target: 1, unlocked_on: "2025-11-14", unlocked_by_session_id: 7, record: {
    exercise_id: 3, exercise: "Single-Arm Assisted Archer Pull-Up", estimated_1rm: 116.67, gain: 0, date: "2025-11-14", reps: 12,
    is_bodyweight: true, added_kg: 22.5, load: { kind: "bodyweight", text: "bodyweight + 22.5 kg", added_kg: 22.5 }, body_weight_kg: 82.5,
  } },
];
const passport = toPassport(passportAchievements);

const emptyPassport = toPassport([
  { id: "sessions-1", name: "First Session", criteria: "Log your first Session", unlocked: false, current: 0, target: 1, unlocked_on: null, unlocked_by_session_id: null },
  { id: "sessions-5", name: "5 Sessions", criteria: "Log 5 Sessions", unlocked: false, current: 0, target: 5, unlocked_on: null, unlocked_by_session_id: null },
  { id: "streak-4", name: "4-Week Streak", criteria: "Train 4 weeks in a row", unlocked: false, current: 0, target: 4, unlocked_on: null, unlocked_by_session_id: null },
  { id: "first-pr", name: "First Record", criteria: "Set your first Personal Record", unlocked: false, current: 0, target: 1, unlocked_on: null, unlocked_by_session_id: null },
]);

// One Stamp's page (#652) over the same catalog, header included, since the Stamp's title is
// the page's display heading. `stamp` is earned: the date, its plain-words explanation and the
// source link. `stamp-locked` opens the 4-Week Streak, whose criteria and best-run progress (the
// longest progress label) replace the explanation and the link. `stamp-record` opens First
// Record, which also lists its lift (#653): a weighted bodyweight one with a long Exercise name.
function StampSurface({ id }: { id: string }): React.JSX.Element {
  const detail = toStampDetail(passportAchievements, id, "kg");
  if (detail === null) throw new Error(`Unknown audit Stamp: ${id}`);
  return (
    <section className="flex flex-col gap-6">
      <BackLink href="/profile/achievements">BACK TO PASSPORT</BackLink>
      <PageHeader overline="PULSE // STAMP" title={detail.name} />
      <StampDetailBody detail={detail} />
    </section>
  );
}

// The Load kinds the two Hand-Authored journeys seed, one per row. The Load value field's unit
// suffix and placeholder follow the kind (ADR-0114), and the widest suffix ("+kg") and widest
// placeholder ("60-70") belong to different kinds. `creation` takes all three; `creation-logged`
// takes the first two on its reps rows (its third is the distance row). All-bodyweight rows
// rendered only one shape of a field that has to fit a `FIELD_WIDTH` cell at 320px.
const CREATION_LOAD_KINDS = ["absolute", "bodyweight", "range"] as const;

// An unfinished Live Session the synthetic account owns, which blocks Switch on the index.
const auditLiveSession: LiveSessionContext = {
  accountId: "audit-synthetic-account",
  liveSlot: {
    sessionId: 1, accountId: "audit-synthetic-account", idempotencyKey: null, sets: [],
    currentIndex: 0, status: "in_progress", startedAt: null, lastActivityAt: null,
  },
};

// A Curated Protocol with the longest shapes the picker and adopt form render: a long authored
// name and description, four main lifts, a 4–12 week range (#684), and the Sensitive Constraint
// caveat above the form (#687), and every required item flagged as missing (#689).
const auditCuratedProtocol: CuratedProtocolSummary = {
  identifier: "beginner-linear-progression",
  version: 1,
  name: "Beginner linear progression for barbell newcomers",
  description:
    "Three full-body barbell sessions a week built on the squat, bench press, overhead press and deadlift. Each main lift goes up 2.5 kg after a session in which every set reaches five, and drops back 10% after a session where one doesn’t.",
  training_type: "strength",
  sessions_per_week: 3,
  min_weeks: 4,
  max_weeks: 12,
  required_equipment: ["barbell", "rack", "bench", "dumbbell"],
  main_lift_input: "starting_weight",
  lifts_needing_a_logged_set: [],
  missing_equipment: ["barbell", "rack", "bench", "dumbbell"],
  // The squat is prefilled from records (#686), so the longest weight hint is on screen.
  main_lifts: [
    {
      key: "squat",
      exercise_name: "Barbell Back Squat",
      default_starting_weight_kg: 20,
      starting_weight_prefill: { kg: 82.5, source: "records" },
      working_set_prefill: null,
    },
    {
      key: "bench",
      exercise_name: "Barbell Bench Press",
      default_starting_weight_kg: 20,
      starting_weight_prefill: { kg: 20, source: "default" },
      working_set_prefill: null,
    },
    {
      key: "press",
      exercise_name: "Barbell Overhead Press",
      default_starting_weight_kg: 20,
      starting_weight_prefill: { kg: 20, source: "default" },
      working_set_prefill: null,
    },
    {
      key: "deadlift",
      exercise_name: "Barbell Deadlift",
      default_starting_weight_kg: 40,
      starting_weight_prefill: { kg: 40, source: "default" },
      working_set_prefill: null,
    },
  ],
  sensitive_constraint_caveat: true,
};

// The previewed plan under the adopt form (#685): the widest line pairs the longest main-lift
// name with an absolute Load and the longest scheme label, beside a qualitative accessory. It
// mixes Training Types, so each Session heading carries its type badge and duration too.
const auditPlanLines: CuratedPlanPrescription[] = [
  {
    exercise_name: "Barbell Overhead Press", sets: 3, reps: "5", rest_seconds: 180,
    recommended_load: { kind: "absolute", text: "102.5 kg", kg: 102.5 },
    prescribed_quantity: { kind: "repetitions", text: "5", count: 5 }, scheme: "greyskull",
  },
  {
    exercise_name: "Dumbbell Romanian Deadlift", sets: 3, reps: "10", rest_seconds: 90,
    recommended_load: { kind: "qualitative", text: "moderate" },
    prescribed_quantity: { kind: "repetitions", text: "10", count: 10 }, scheme: "double_progression",
  },
];
const auditCuratedPreview = {
  snapshot: defaultFormSnapshot(adoptFormDefaults(auditCuratedProtocol)),
  plan: curatedPlanView({
    identifier: auditCuratedProtocol.identifier, version: 1, weeks: 2, sessions_per_week: 2,
    sessions: [1, 2].flatMap((week) => [
      {
        week, day: 1, title: "Workout A", training_type: "strength", duration_minutes: 55,
        prescriptions: auditPlanLines,
      },
      {
        week, day: 2, title: "Long easy run", training_type: "cardio", duration_minutes: 50,
        prescriptions: auditPlanLines,
      },
    ]),
  }),
};

// The same Curated Protocol asking for a working set per main lift, as the wave Curated Protocol
// does (#693): each lift's weight and reps share a row, under the lift's name. The squat's
// working set comes from records, so the longest weight hint is on screen.
const auditWaveCuratedProtocol: CuratedProtocolSummary = {
  ...auditCuratedProtocol,
  main_lift_input: "working_set",
  main_lifts: auditCuratedProtocol.main_lifts.map((lift, index) => ({
    ...lift,
    working_set_prefill:
      index === 0
        ? { kg: 102.5, reps: 12, source: "records" }
        : { kg: lift.default_starting_weight_kg + 40, reps: 5, source: "records" },
  })),
};

function Content() {
  switch (journey) {
    case "charts": return <ChartAccessibilityFixture />;
    case "motion": return <><GenerationProgress /><Skeleton className="h-12" /><SyncStatusBanner /></>;
    case "adhoc": return <AdhocLogForm today="2026-09-26" unit="kg" />;
    case "correction": return <CorrectLogForm logId={1} fields={correctionFieldsFromRecord(history(1)[0], "kg")} today="2026-09-26" unit="kg" />;
    case "profile": return <ProfileForm profile={profile} submitLabel="Save profile" />;
    case "sessions": return <SessionsLibrary sessions={count === 0 ? [] : sessions} />;
    case "sessions-filtered": return <SessionsLibrary sessions={sessions} />;
    // The new-Protocol peer choice over the Curated Protocol picker (#684).
    case "curated": return <><NewProtocolChoices choices={newProtocolChoices("curated", { hasCuratedProtocols: true })} /><CuratedProtocolPicker rows={count === 0 ? [] : [curatedProtocolRow(auditCuratedProtocol)]} /></>;
    case "curated-adopt": return <CuratedAdoptForm identifier={auditCuratedProtocol.identifier} defaults={adoptFormDefaults(auditCuratedProtocol)} initialPreview={auditCuratedPreview} caveat={curatedCaveat(auditCuratedProtocol)} />;
    // The notice that replaces it while lifts have no logged set (#694): every lift named, the longest body.
    case "curated-wave-unlogged": return <CuratedNotice notice={curatedLoggedSetNotice({ ...auditWaveCuratedProtocol, lifts_needing_a_logged_set: auditWaveCuratedProtocol.main_lifts.map((lift) => lift.key) }) ?? { title: "", body: "" }} />;
    case "curated-wave-adopt": return <CuratedAdoptForm identifier={auditWaveCuratedProtocol.identifier} defaults={adoptFormDefaults(auditWaveCuratedProtocol)} initialPreview={null} caveat={null} />;
    // With the note a Curated Protocol adopted set aside lands on (#687), naming the set-aside row.
    case "protocols": {
      const notice = count === 0 ? null : curatedSetAsideNotice("2", protocolIndexEntries);
      return <ProtocolsIndex index={protocolsIndex(count === 0 ? [] : protocolIndexEntries, { liveSlot: null, accountId: "audit-synthetic-account" })}>{notice !== null ? <AdoptedSetAsideNote notice={notice} /> : null}</ProtocolsIndex>;
    }
    // The same index with a Live Session in progress (#638): every set-aside row's Switch is
    // blocked and carries its reason and a Resume link, the widest shape a row action takes.
    case "protocols-live": return <ProtocolsIndex index={protocolsIndex(protocolIndexEntries, auditLiveSession)} />;
    // The server renders the first window; a count beyond it exercises "Show more" (ADR-0128).
    case "history": return <HistoryBrowser index={historyIndex(count)} firstWindow={history(count).slice(0, HISTORY_WINDOW).map(toHistoryCard)} unit="kg" />;
    // History's Month view with a day selected (ADR-0138), the shape that opts History into the
    // wide column (ADR-0088): the grid beside the list from `lg:`, above it on a phone. The day
    // holds every synthetic record, so the "Show all of September 2026" control is on screen too.
    case "history-filtered": return <HistoryBrowser index={historyIndex(count)} firstWindow={history(count).slice(0, HISTORY_WINDOW).map(toHistoryCard)} unit="kg" />;
    case "history-month": return <HistoryBrowser index={historyIndex(count)} firstWindow={history(count).slice(0, HISTORY_WINDOW).map(toHistoryCard)} unit="kg" />;
    case "catalog": return <ExerciseCatalogTaxonomy initialFilters={{ query: "", muscleGroups: [], equipment: [], difficulty: [] }} initialTaxonomy={count === 0 ? { groups: [], total: 0 } : count > 50 ? { total: count, groups: [{ pattern: "squat", count, exercises: Array.from({ length: count }, (_, i) => ({ ...exercises[i % 50], id: i + 1 })) }] } : taxonomy} equipmentOptions={["barbell", "dumbbell"]} myEquipment={["barbell"]} usage={[]} referenceIso="2026-09-26" unit="kg" />;
    case "creation": return <PlanHandAuthoredSessionForm draftId="audit-only" unit="kg" seed={{ trainingType: "strength", exercises: exercises.slice(0, 3).map((exercise, index) => ({ exerciseId: exercise.id, exerciseName: exercise.name, kind: "repetitions", unit: "km", sets: "3", reps: "12", loadKind: CREATION_LOAD_KINDS[index], loadValue: "" })) }} />;
    // The Log form (`/sessions/log`). The matrix only ever mounted the plan-only form
    // (Capture), which has no "SETS PERFORMED" half, so the performed-set grid was never
    // rendered in any recorded capture. This case measures it. The product form starts blank, so
    // the harness mounts its account-scoped body with rows already added.
    //
    // The third row is a **distance**, which is what renders the performed-set `<fieldset>`
    // (ADR-0108's `FieldGroup`, holding ADR-0032's distance-and-time pair). Every row here was
    // `repetitions`, so that branch — the widest of the three, three controls under one caption —
    // was renderable and rendered by no journey, and a fieldset is precisely the box ADR-0085
    // floors at its content's minimum width. The reps rows stay beside it, so one capture holds
    // both shapes.
    case "creation-logged": return <AccountScopedLogForm draftId="audit-only-logged" today="2026-09-26" unit="kg" initialRows={() => exercises.slice(0, 3).map((exercise, index) => ({ ...seededPlanRow(index === 2 ? { exerciseId: exercise.id, exerciseName: exercise.name, kind: "distance", unit: "km", sets: "3", reps: "5", loadKind: "bodyweight", loadValue: "" } : { exerciseId: exercise.id, exerciseName: exercise.name, kind: "repetitions", unit: "km", sets: "3", reps: "12", loadKind: CREATION_LOAD_KINDS[index], loadValue: "" }), performedSets: [makePerformedSet()] }))} />;
    case "logging": return <LogSessionForm sessionId={1} prescriptions={prescriptions} today="2026-09-26" unit="kg" />;
    // `live-resting` is the same screen; the runner completes its first exercise before measuring.
    case "live-resting":
    case "live": return <LiveSessionScreen session={liveWorkout} today="2026-09-26" defaultRestSeconds={60} keepScreenAwake={false} unit="kg" />;
    case "analytics": return <Analytics />;
    case "home": return <Home />;
    // The Exercise detail page's SPECS lens, which carries the framed illustration (ADR-0095).
    // Its box is reserved by the layout rather than by the image, so this measures the box the
    // page actually holds open while the bytes never arrive.
    // The Progress Story leads that page (ADR-0127): a headline and two linked sessions side by
    // side, the pair being the one thing on it that halves 320px.
    case "exercise": return (
      <div className="flex flex-col gap-7">
        <ProgressStoryCard story={toProgressStoryView(progressStory, "kg")} />
        <SpecsPanel exercise={exerciseDetail} topSetSeries={[]} unit="kg" />
      </div>
    );
    // The admin catalog browser (ADR-0097) and, beneath it, one audit-trail row in the shape
    // the admin editor renders it — the reader's-clock instant (ADR-0096) is the longest text
    // in that row. Neither admin screen was in any journey before.
    case "admin": return <AdminAudit />;
    // The admin home dashboard (ADR-0142): the catalog tiles over Publishing and Operations.
    case "admin-home": return <AdminHome />;
    case "ai-audit-log": return <AiAuditLogSurface />;
    // The admin exercise catalog (#772): the browser opts the page into the wide column, so at
    // 1440px it is the table and at 320px the card list — the same component the page mounts.
    case "admin-catalog": return <AdminExerciseBrowser rows={adminExerciseRows} />;
    case "confirm": return <ConfirmSurface />;
    case "warm-up": return <WarmUpSurface confirming={false} />;
    case "warm-up-replace": return <WarmUpSurface confirming />;
    case "substitution": return <SubstitutionSurface />;
    case "sheet": return <SheetSurface />;
    case "session-header": return <SessionHeaderSurface />;
    case "handoff": return <HandoffSurface />;
    case "launchpad": return <LaunchpadSurface />;
    case "levels": return <FitnessLevelSurface />;
    case "avatar": return <AvatarSurface />;
    // The note a freshly adopted Protocol shows once generating it set the previous one aside
    // (ADR-0125). It renders only on that landing, so no other journey shows it; the label is
    // the worst an authored name can be, 120 unbroken characters.
    case "set-aside": return <SetAsideNote label={"W".repeat(120)} />;
    // The "Based on" line a Protocol or Session adopted from a Curated Protocol shows (#688). Its
    // name is authored content, so the worst case is 120 unbroken characters.
    case "based-on": return <BasedOnNote lineage={{ identifier: "audit", version: 1, name: "W".repeat(120) }} />;
    case "passport": return <TrainingPassport passport={passport} />;
    case "passport-open": return <TrainingPassport passport={passport} moreToEarnOpen />;
    case "passport-empty": return <TrainingPassport passport={emptyPassport} />;
    case "stamp": return <StampSurface id="sessions-25" />;
    case "stamp-locked": return <StampSurface id="streak-4" />;
    case "stamp-record": return <StampSurface id="first-pr" />;
    case "contrast": return <ContrastSamples />;
    default: throw new Error(`Unknown audit journey: ${journey}`);
  }
}

// Shell spacing copied from RootLayout, both widths (ADR-0088); Clerk chrome is replaced with
// the signed-in header's Avatar link, drawn as the default Novice (ADR-0136). `?admin=1` mounts the sidebar's admin entry, which the real shell
// renders from a server-resolved role claim this harness has no way to hold.
const isAdmin = params.get("admin") === "1";
createRoot(document.getElementById("root")!).render(<NavigationGuardProvider>
  <div className="lg:flex">
    <Sidebar isAdmin={isAdmin} />
    <div className="flex min-w-0 flex-1 flex-col">
      <header className="sticky top-0 z-30 border-b border-border bg-base/90 pt-[env(safe-area-inset-top)] backdrop-blur"><div className="mx-auto flex h-14 max-w-shell items-center justify-between px-6 lg:max-w-shell-wide"><span className="label-mono text-[13px] font-bold tracking-[0.2em]">PULSE //</span><a href="#" className="-mr-1.5 flex size-11 items-center justify-center rounded-full"><Avatar art={avatarArt(DEFAULT_AVATAR_ID, DEFAULT_AVATAR_UNIVERSE)} loading="eager" /><span className="sr-only">Account</span></a></div></header>
      <main id="main-content" className="mx-auto min-h-[calc(100vh-3.5rem)] w-full max-w-shell px-6 pt-6 pb-[calc(7rem+env(safe-area-inset-bottom))] lg:max-w-shell-wide lg:pb-16" data-journey={journey}>
        {/* The content column. No journey here opts in with `data-shell="wide"`, which is the
            point: `audit/wide.mjs` gates on an unconverted page staying 26rem inside the wide
            frame. Converting a journey means adding that attribute to its own root. */}
        <div data-shell-column className="mx-auto w-full lg:max-w-shell lg:has-[[data-shell=wide]]:max-w-shell-wide"><Content /><p className="mt-6 text-sm text-text-muted">End of synthetic fixture</p></div>
      </main>
    </div>
  </div>
  <TabBar />
</NavigationGuardProvider>);
