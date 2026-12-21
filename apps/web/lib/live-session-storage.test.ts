import { test } from "node:test";
import assert from "node:assert/strict";

import {
  LIVE_SESSION_SLOT_KEY,
  saveLiveSession,
  loadLiveSession,
  clearLiveSession,
  type SlotStorage,
} from "./live-session-storage.ts";
import {
  initLiveSession,
  liveSessionReducer,
} from "./live-session.ts";
import type { LiveSessionState } from "./live-session.ts";
import type { WorkoutSession } from "./sessions-types.ts";

// Single-slot `localStorage` persistence for the Live Session (issue #91 — F2·S6,
// ADR-0012). At most one performance is ever stored, so the whole engine state
// round-trips through one key. Stored data is never trusted: a malformed or
// stale-shaped slot deserializes to null (falling back to a fresh start), never a
// throw. The logic takes an injected Storage so it is testable without a DOM.

const SESSION: WorkoutSession = {
  id: 42,
  clerk_user_id: "user_1",
  training_type: "strength",
  duration_minutes: 45,
  has_been_regenerated: false,
  prescriptions: [
    {
      position: 1,
      sets: 2,
      reps: "8-12",
      rest_seconds: 90,
      tempo: null,
      recommended_load: { kind: "absolute", text: "70 kg", kg: 70 },
      exercise_id: 100,
      exercise_name: "Back Squat",
      exercise_description: null,
      targeted_muscles: ["quads"],
      required_equipment: ["barbell"],
      provenance: "curated",
    },
  ],
};

// A Map-backed fake of the injected Storage subset.
function fakeStorage(): SlotStorage & { size: () => number } {
  const map = new Map<string, string>();
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
    size: () => map.size,
  };
}

function inProgress(): LiveSessionState {
  return liveSessionReducer(initLiveSession(SESSION, "kg"), {
    type: "START",
    now: 1_000_000,
    accountId: "user_1",
  });
}

test("saveLiveSession then loadLiveSession round-trips the state unchanged", () => {
  // Arrange — a mid-performance state (first set completed)
  const storage = fakeStorage();
  const state = liveSessionReducer(inProgress(), {
    type: "COMPLETE_SET",
    index: 0,
    reps: 9,
    loadKind: "absolute",
    loadValue: "72.5",
    rpe: 8,
    now: 1_040_000,
  });

  // Act
  saveLiveSession(storage, state);
  const loaded = loadLiveSession(storage);

  // Assert — the exact same state comes back
  assert.deepEqual(loaded, state);
});

test("loadLiveSession returns null when the slot is empty", () => {
  const storage = fakeStorage();
  assert.equal(loadLiveSession(storage), null);
});

test("loadLiveSession returns null for malformed JSON rather than throwing", () => {
  // Arrange — a corrupt slot
  const storage = fakeStorage();
  storage.setItem(LIVE_SESSION_SLOT_KEY, "{not json");

  // Act / Assert — never trust stored data: a parse failure falls back to empty
  assert.equal(loadLiveSession(storage), null);
});

test("loadLiveSession returns null for a well-formed but wrong-shaped slot", () => {
  // Arrange — valid JSON that is not a Live Session state (e.g. a stale schema)
  const storage = fakeStorage();
  storage.setItem(LIVE_SESSION_SLOT_KEY, JSON.stringify({ foo: "bar" }));

  // Act / Assert
  assert.equal(loadLiveSession(storage), null);
});

test("loadLiveSession rejects a legacy slot missing the Superset overlay fields", () => {
  // Arrange — a slot in the pre-#161 shape: a solo set with `moduleIndex` but
  // none of the Superset-overlay fields (unitIndex/supersetLabel/restsAfter…).
  // Hydrating it would render "SUPERSET undefined" and suppress rest timers.
  const storage = fakeStorage();
  const legacySet = {
    exerciseId: 100,
    exerciseName: "Back Squat",
    moduleIndex: 0,
    setNumber: 1,
    status: "pending",
  };
  storage.setItem(
    LIVE_SESSION_SLOT_KEY,
    JSON.stringify({
      sessionId: 42,
      currentIndex: 0,
      status: "in_progress",
      startedAt: 1_000_000,
      lastActivityAt: 1_000_000,
      sets: [legacySet],
    }),
  );

  // Act / Assert — the stale-shaped slot is rejected, so the caller starts fresh
  assert.equal(loadLiveSession(storage), null);
});

test("saveLiveSession persists the owner's account id", () => {
  // Arrange / Act — a slot stamped with its owner (ADR-0059) round-trips its id
  const storage = fakeStorage();
  saveLiveSession(storage, inProgress());

  // Assert — the persisted slot carries who it belongs to
  assert.equal(loadLiveSession(storage)?.accountId, "user_1");
});

test("loadLiveSession rejects a legacy slot with no account id", () => {
  // Arrange — a slot in the pre-#411 shape: otherwise well-formed, but no owner. Rather
  // than guess an owner, hydration rejects it — the same "start fresh" outcome as any
  // structurally invalid slot (ADR-0059), so a legacy slot is never mis-attributed.
  const storage = fakeStorage();
  const ownerless: Record<string, unknown> = { ...inProgress() };
  delete ownerless.accountId;
  storage.setItem(LIVE_SESSION_SLOT_KEY, JSON.stringify(ownerless));

  // Act / Assert
  assert.equal(loadLiveSession(storage), null);
});

test("loadLiveSession rejects a slot whose account id is not a string", () => {
  // Arrange — a tampered/foreign-shaped slot with a non-string owner
  const storage = fakeStorage();
  storage.setItem(
    LIVE_SESSION_SLOT_KEY,
    JSON.stringify({ ...inProgress(), accountId: 12345 }),
  );

  // Act / Assert — the malformed owner is rejected, not coerced
  assert.equal(loadLiveSession(storage), null);
});

test("saveLiveSession persists the finish idempotency key", () => {
  // Arrange — a slot whose START stamped a finish key (ADR-0060, issue #412)
  const storage = fakeStorage();
  const keyed = { ...inProgress(), idempotencyKey: "finish-key-abc" };
  saveLiveSession(storage, keyed);

  // Assert — the key round-trips so a resumed finish resends the same one
  assert.equal(loadLiveSession(storage)?.idempotencyKey, "finish-key-abc");
});

test("loadLiveSession accepts a slot with no idempotency key (a pre-#412 slot)", () => {
  // Arrange — an otherwise well-formed slot with a null key, as written before #412.
  // Unlike the owner id, a missing key must NOT purge the slot: it is still valid to
  // resume and mints a key at finish (ADR-0060), so hydration keeps it.
  const storage = fakeStorage();
  const keyless: Record<string, unknown> = { ...inProgress() };
  delete keyless.idempotencyKey;
  storage.setItem(LIVE_SESSION_SLOT_KEY, JSON.stringify(keyless));

  // Act / Assert — the slot survives (a null key deserializes cleanly)
  assert.equal(loadLiveSession(storage)?.sessionId, 42);
  assert.equal(loadLiveSession(storage)?.idempotencyKey ?? null, null);
});

test("loadLiveSession rejects a slot whose idempotency key is not a string", () => {
  // Arrange — a tampered slot with a non-string key
  const storage = fakeStorage();
  storage.setItem(
    LIVE_SESSION_SLOT_KEY,
    JSON.stringify({ ...inProgress(), idempotencyKey: 12345 }),
  );

  // Act / Assert — a malformed key is rejected, not coerced
  assert.equal(loadLiveSession(storage), null);
});

test("loadLiveSession restores a slot saved before Set Type, its sets reading as working", () => {
  // Arrange — an otherwise well-formed slot whose sets carry no Set Type, as written
  // before #777. Like the idempotency key, the missing field must NOT purge the slot.
  const storage = fakeStorage();
  const legacy = {
    ...inProgress(),
    sets: inProgress().sets.map((set) => {
      const untyped: Record<string, unknown> = { ...set };
      delete untyped.setType;
      return untyped;
    }),
  };
  storage.setItem(LIVE_SESSION_SLOT_KEY, JSON.stringify(legacy));

  // Act
  const loaded = loadLiveSession(storage);

  // Assert — the slot resumes and every set reads as working
  assert.ok(loaded);
  assert.equal(loaded.sets.length, legacy.sets.length);
  assert.ok(loaded.sets.every((set) => set.setType === "working"));
});

test("a warm-up set's Set Type round-trips through the slot", () => {
  // Arrange — a performance whose first line is a hand-authored warm-up
  const storage = fakeStorage();
  const session: WorkoutSession = {
    ...SESSION,
    prescriptions: SESSION.prescriptions.map((p, index) =>
      index === 0 ? { ...p, set_type: "warm_up" } : p,
    ),
  };
  const state = liveSessionReducer(initLiveSession(session, "kg"), {
    type: "START",
    now: 1_000_000,
    accountId: "user_1",
  });

  // Act
  saveLiveSession(storage, state);

  // Assert
  assert.equal(loadLiveSession(storage)?.sets[0].setType, "warm_up");
});

test("a set's Target Effort round-trips through the slot", () => {
  // Arrange
  const storage = fakeStorage();
  const target = { scale: "rir" as const, value: 2 };
  const state = inProgress();

  // Act
  saveLiveSession(storage, {
    ...state,
    sets: state.sets.map((set) => ({ ...set, targetEffort: target })),
  });

  // Assert
  assert.deepEqual(loadLiveSession(storage)?.sets[0].targetEffort, target);
});

for (const [name, stored] of [
  ["absent", undefined],
  ["malformed", { scale: "borg", value: "8" }],
] as const) {
  test(`loadLiveSession resumes a slot whose Target Effort is ${name}, reading it as no target`, () => {
    // Arrange — a slot written before #794 has no such field; it must NOT purge the slot
    const storage = fakeStorage();
    const state = inProgress();
    const legacy = { ...state, sets: state.sets.map((set) => ({ ...set, targetEffort: stored })) };
    storage.setItem(LIVE_SESSION_SLOT_KEY, JSON.stringify(legacy));

    // Act
    const loaded = loadLiveSession(storage);

    // Assert
    assert.ok(loaded);
    assert.ok(loaded.sets.every((set) => set.targetEffort === null));
  });
}

test("clearLiveSession empties the slot", () => {
  // Arrange
  const storage = fakeStorage();
  saveLiveSession(storage, inProgress());

  // Act
  clearLiveSession(storage);

  // Assert — the slot is gone
  assert.equal(loadLiveSession(storage), null);
  assert.equal(storage.size(), 0);
});

test("saveLiveSession keeps a single slot — a second save overwrites the first", () => {
  // Arrange — one slot only (ADR-0012)
  const storage = fakeStorage();
  saveLiveSession(storage, inProgress());
  const advanced = liveSessionReducer(inProgress(), { type: "ADVANCE" });

  // Act — save a second state
  saveLiveSession(storage, advanced);

  // Assert — still exactly one key, holding the latest state
  assert.equal(storage.size(), 1);
  assert.deepEqual(loadLiveSession(storage), advanced);
});

test("a performance with a reopened set round-trips through the slot unchanged", () => {
  // Reopen (ADR-0089) adds no field to the state: a reopened set is simply pending
  // again, with its entered values retained. So the slot's shape — and the validator
  // that guards it — is untouched, and a performance started on an older build needs
  // no migration and is never purged for shape. This asserts that property rather
  // than leaving it assumed.
  const storage = fakeStorage();
  let state = liveSessionReducer(inProgress(), {
    type: "COMPLETE_SET",
    index: 0,
    reps: 9,
    loadKind: "absolute",
    loadValue: "72.5",
    rpe: 8,
  });
  state = liveSessionReducer(state, { type: "REOPEN_SET", index: 0 });

  saveLiveSession(storage, state);

  // The slot deserializes (the shape guard still accepts it) and is identical — the
  // reopened row keeps its status and the values the user will correct from.
  const restored = loadLiveSession(storage);
  assert.deepEqual(restored, state);
  assert.equal(restored?.sets[0].status, "pending");
  assert.equal(restored?.sets[0].loadValue, "72.5");
});
