# Workout Manager

An AI-assisted application for creating, following, and tracking fitness workouts. This glossary fixes the language used across the domain so that the *plan* a user is given and the *record* of what they actually did are never confused.

The terms defined here are the words the product speaks: each term's canonical name is the **user-facing label** — every UI string, not merely an internal identifier — and its **_Avoid_** list names the synonyms that must not appear in prose, in code, or on screen. A friendlier word is not swapped in at the UI boundary; where a term risks being opaque, it is *taught* in place (a clarifying subtitle) rather than renamed.

## Plan vs. Record

The single most important distinction in the domain: a **plan** is what the AI prescribes; a **record** is what the user actually performed. They are separate concepts, and the same plan can be performed many times.

**Protocol**:
A user-owned training plan: a fully enumerated set of Sessions spanning a user-chosen number of weeks, each Session occupying a specific position; the same logical workout may differ from week to week to express progression and deloads. It originates as the user's own copy of an AI generation or of a Curated Protocol (see Adopt) and may then be **edited directly by the user** — reshaping the number of weeks and the per-week session count, adding or removing Sessions, and authoring Exercise Prescriptions by hand — so a Protocol's content is not necessarily wholly AI-generated. Editing only ever reaches the *un-performed* remainder: a Session the user has already performed is settled record and is never rewritten or reordered. May carry a user-given name. Mutating a Protocol never affects other users or the cache.
_Avoid_: Plan, routine, cycle, Program

**Current Protocol**:
The one Protocol a user is actively working through, which Home surfaces the Next Session from: the unfinished Protocol the user most recently made Current, by Adopting it or by **Switching** to it. Generating a new Protocol therefore **supersedes** the prior one, which is **set aside**; when none is unfinished, Home prompts a new generation. A Protocol is deleted only when un-started — no Logged Session of any Completion Outcome references any of its Sessions (ADR-0125).
_Avoid_: Active plan, selected protocol, today's protocol, Protocol library (Library already names the Catalog pick widget and the Session Library), discard/abandon/archive (a superseded Protocol is set aside, not removed)

**Set aside**:
The state of a Protocol the user owns that is unfinished but not Current — superseded by a generation or by a Switch, or adopted set aside: a Curated Protocol adopted by a user with a Sensitive Constraint arrives set aside and is never made Current until they Switch to it (ADR-0130). Its Sessions and records are intact and it can be **Switched** to, picking up exactly where the user left off.
_Avoid_: Paused, inactive, archived, abandoned

**Switch**:
Making a set-aside Protocol Current again, setting the previous Current Protocol aside. A plan-side choice only: it writes nothing to any Session or Logged Session.
_Avoid_: Resume (that is the Live Session), activate, select

**Finished Protocol**:
A Protocol every Session of which has been performed — it has no Next Session, so it is never Current and never set aside.
_Avoid_: Completed (that word belongs to the Completion Outcome), archived, done

**Next Session**:
The next un-performed Session in a self-paced Protocol's ordered sequence — what the user is prompted to do next. There is no calendar; "next" means next in position, never a dated "today". The thing a user initiates from Home is always a Session, never a whole Protocol.
_Avoid_: Today's session, today's protocol, scheduled session

**Session**:
A single prescribed workout, composed of Exercise Prescriptions. One unified concept: a Session may belong to a Protocol (carrying a Week/Day position) or stand alone (generated or hand-authored on its own, with no parent or position). It is a *plan*, not a record of execution. Logging and feedback work identically whether or not it belongs to a Protocol.
_Avoid_: Workout, training (when referring to the plan)

**Training Type**:
The kind of training a Session is, drawn from a small curated set — **strength**, **cardio**, **hiit**, **yoga**, or **mobility**. It is the dimension a **Declared Fitness Level** is held per — and therefore the dimension an **Effective Fitness Level** is projected per (a user can be Level 8 at strength and Level 2 at yoga) — and it is carried on both the *plan* (a Session) and the *record* — every **Logged Session** declares its own, so History and Analytics can slice by it without reaching back to a plan, and a plan-less Logged Session (which has no plan behind it) still names one. The set is curated and fixed, never AI- or user-invented; a plan-less record's Training Type is the one such field a **Log Correction** may change. Distinct from **Muscle Group** (the coarse anatomical roll-up) and from the endurance / Quantity-kind axis; there is no finer activity taxonomy (running vs. cycling) in v1.
_Avoid_: Modality, discipline, category, workout type, session type

**Hand-Authored Session**:
A Session a user builds by hand with **no AI call** — choosing its Exercise Prescriptions, sets, reps, rest, tempo, Load, and Supersets directly — to record training done outside any generated plan. It is a first-class standalone Session (no Protocol parent) that **persists as a reusable plan** and is logged, re-logged, and corrected exactly like a generated one. Distinct from a plan-less Logged Session, which records sets with *no plan at all* behind them: a Hand-Authored Session *is* a plan, merely not an AI-authored one. Its Session Provenance is `user_authored`.
_Avoid_: Custom workout, manual workout, Workout, my routine

**Session Provenance**:
How a Session's plan came to exist: `ai_generated` (produced by the generation pipeline), `user_authored` (built by hand, no AI — a Hand-Authored Session), or `curated` (adopted from a human-authored, reviewed **Curated Protocol**, ADR-0130). Carried on every Session so plan-quality affordances that assume the AI wrote it — Generation Feedback and Regeneration — are offered only on an `ai_generated` plan, never on a `user_authored` or `curated` one. Parallel to an Exercise's Provenance and named the same way, but a distinct axis on a distinct concept (the plan, not the movement).
_Avoid_: Origin, source, generated flag

**Catalog**:
The shared, global set of all Exercises — one movement definition per normalized name (ADR-0002), owned by no user and reused across everyone: an AI-invented or user-typed movement is stored once for all. Its entries span every Provenance (curated / AI-generated / user-entered) and every Catalog Completeness tier (Stub / Listable / Enriched), and membership is never deleted. Users **Browse the Catalog** to discover Exercises and open Exercise Detail — a read-only act that never edits it. Distinct from a Protocol or Session, which are user-owned plans that *reference* Catalog Exercises. Membership is never deleted **while referenced**: an unwanted Exercise is **Retired** (hidden from discovery, still resolvable) and only ever hard-deleted when it is both Retired and wholly unreferenced (ADR-0076).
_Avoid_: Library (that is the pick-mode widget over the Catalog, not the Catalog itself), database, exercise list, movement list

**Exercise**:
A movement definition in the shared, global Catalog — name, description, ordered Execution Steps, targeted muscles (split into Primary and Secondary), difficulty, required equipment, variations, alternatives, precautions, and an optional Exercise Image. One Exercise (e.g. "Barbell Back Squat") is shared across all users; AI-invented movements are stored once and enriched once for everyone. Distinct from the prescription of its sets/reps.
_Avoid_: Movement (as the user-facing term for this concept — every UI label, placeholder, and count says "Exercise"; "movement" is fine only as common-noun prose describing what an Exercise *is*), Exercise Prescription (when referring to the definition)

**Execution Steps**:
The ordered sequence of instructions for performing an Exercise — an enumerated list of discrete steps, not a prose blob. The count of steps reflects what the author (AI enrichment) actually wrote; there is no sentence-level chopping that fabricates step boundaries. An Exercise with no discrete steps carries a single step (rendered as plain guidance) rather than a false "step 01 of 1".
_Avoid_: Instructions (as free text), how-to, description

**Exercise Prescription**:
The prescription of one Exercise inside a Session — the sets, prescribed **Quantity** (a typed reps / distance / duration target, not a bare rep count — ADR-0050), rest, tempo, and recommended **Load** the user is told to perform. References a catalog Exercise. Distinct from the Exercise definition.
_Avoid_: Exercise (when referring to the prescribed sets/reps)

**Superset**:
An ordered group of two or more Exercise Prescriptions within one Session, performed in **rounds** — one set of each member in turn — resting only at the **round boundary**, never between members. It is an ordering-and-rest overlay on Prescriptions: it does not change what each set *is* (reps, load, and muscle attribution are unchanged), only the sequence in which sets are performed and where rest falls. A Prescription belongs to at most one Superset, and Supersets do not nest. The one umbrella term covers two members and many (no separate "circuit" or "giant set").
_Avoid_: Circuit, giant set, block, group (bare, collides with Muscle Group), module (that is one Prescription), compound set

**Session Section**:
The part of a Session's arc an Exercise Prescription sits in — **Warm-up**, **Main work**, **Accessory**, or **Cooldown** — that a builder's composition strip groups a Session by (ADR-0074). Like **Movement Pattern**, **Muscle Group**, and **Catalog Completeness**, it is a **read-time projection** — never a stored column, never a migration, never an AI call per read, re-derived for free as a plan is edited — but unlike Movement Pattern (a property of one Exercise in isolation) it is a property of a Prescription *in the ordered context of its Session*, so it is classified over the whole ordered list. The rules, in strength order: an explicit **warm-up** Set Type or the leading run of mobility/prep/cardio movements is **Warm-up**; the trailing run of stretch/breathing (or timed-cardio) movements is **Cooldown**; the first three **compound** movements of the remaining work block are **Main work**; everything else — isolation or core, or compound movements past the cap — is **Accessory**. A **Superset** is sectioned as one block: it takes one main-work slot when any member is compound, and all its members share the group's strongest section, so a core hold paired with pull-ups reads as Main work beside them. Warm-up is only ever leading and Cooldown only trailing, so the four read as contiguous bands in Session order. A movement no rule confidently claims falls to **Accessory** (the neutral supporting-work bucket), never forced into Main work — the honesty of leaving an unmapped muscle **Unclassified**. A **discovery/authoring** axis only: it feeds no generation input, cache key, or Progression, and never gates advancement. Because it is derived, a movement is *influenced into* a Section — reordered to the front/back for warm-up/cooldown, or given a warm-up **Set Type** — never assigned a stored Section label; the builder's composition strip drags a tile by **reordering** it, not by tagging it. Distinct from **Role** (the audience axis — protocol-follower / session-author / admin, ADR-0071): that is *who the person is*, this is *where a movement sits in a workout*. Distinct too from **Set Type** `warm-up`, with which it shares only a word: a Set Type is a per-**set**, record-bearing annotation that leaves working-set analytics, while a warm-up **Section** is a per-**exercise**, plan-only, derived composition band — the two are orthogonal (a main-work lift may open with warm-up **sets**), so a builder that shows the band suppresses the redundant per-row warm-up Set-Type chip rather than merging the concepts.
_Avoid_: Role (that is the audience axis, ADR-0071), Block, Phase (that is a Tempo term), Group (collides with Muscle Group), Segment, category, movement role

**Load**:
The weight prescribed or performed for a set, expressed as one of several *kinds* rather than a bare number: an **absolute** weight (e.g. 70 kg), **bodyweight** (optionally plus added load), a **percent of 1RM**, a **qualitative** effort ("moderate"), or a **range**. Only absolute loads — and bodyweight / percent loads once resolved against the user's mass or estimated 1RM — carry a numeric weight; qualitative loads never do. The free-text-ness is essential to the domain: the AI legitimately prescribes bodyweight and %-based work, so a Load is a *typed value*, never reducible to a single kg figure.
_Avoid_: Weight (bare), tonnage (for a single set), kg (as the only form)

**Quantity**:
How much of a movement a set prescribes or records, expressed as one of several *kinds* rather than a bare repetition count: a number of **repetitions**, a **distance** covered, or a **duration** worked or held. The counterpart axis to Load — Load is how hard, Quantity is how much — and typed for the same reason: a 10 km run and a set of eight squats are both real sets, and reducing either to a repetition count destroys its meaning. Derived figures such as pace are never stored on a Quantity; they are read-time projections of it, as Estimated 1RM is of a Load.
_Avoid_: Reps (bare — that is one kind), work, volume (that is kg tonnage), amount, measure

**Tempo**:
The prescribed speed of a repetition's phases on an Exercise Prescription, written as the standard 3- or 4-number notation — lowering / pause / lifting (/ pause at top), each figure a count of seconds. Read by the standard **eccentric-first** convention regardless of whether a movement actually begins with the lift (a deadlift or pull-up is not re-inspected per exercise), with a `0` or `X` in a movement phase meaning *explosive* and a `0` in a pause phase meaning *no pause*. The raw code is the stored form; the plain-language phase expansion ("3s lower · 1s pause · 1s lift") and a coarse, curated **three-state label** — **Explosive**, **Controlled**, or **Slow** — are **read-time projections** of it, never stored. The label is a signal, not a score: a deterministic function of the parsed tempo (explosive lift wins, then a slow/paused eccentric, else controlled), the same species as the three-state Readiness signal. A value that does not parse as 3- or 4-token notation falls back to its raw text rather than a fabricated interpretation.
_Avoid_: Cadence, rep speed, rep timing

**Set Type**:
A curated, fixed label for what one set *is* — **warm-up**, **working**, **drop**, **failure**, or **AMRAP** — drawn from a closed set (never AI- or user-invented, the same species as Training Type and Progression Scheme). Optional and **descriptive only**: an unset Set Type resolves to **working**, so a plain set needs no choice, and Set Type **never feeds Progression** (schemes still read the rep grammar — an `AMRAP` label is not the `"5+"` rep target, nor Greyskull's AMRAP final set). Carried per Exercise Prescription on the *plan* and per Logged Set on the *record* (ADR-0065). Its one behavioural effect is on read-time analytics — a **warm-up** set is excluded from Volume, from strength records (Estimated 1RM / Personal Record / Top Set), and from what the Completion Outcome counts (ADR-0144), while XP, Streak, and Logged Count stay type-neutral (#453). The v1 foundation (#449) made Set Type a persisted, round-tripping, badge-rendered annotation; #453 added the warm-up exclusion — every *other* member (working / drop / failure / AMRAP) and the unset default read as **working** and count everywhere, so no legacy figure moves.
_Avoid_: Set kind, set tag, working-set flag, circuit (that is a Superset)

**Effort**:
How hard a set was or should be, expressed as a **typed value** `{scale, value}` rather than a bare number — the scale is either **RPE** (0–10, higher is harder, half-steps allowed) or **RIR** (reps in reserve, integer 0–5, higher is easier). The same typed-value discipline as Load and Quantity: the scale is stored, never guessed, and the cross-scale rendering (`rpe ≈ 10 − rir`) is a read-time projection computed per reader. Appears on the *record* as the logged Performance Feedback of a Logged Set, and — as **Target Effort** — on the *plan* (ADR-0066).
_Avoid_: RPE/RIR (bare, as the concept name — those are its two scales), difficulty score, intensity

**Target Effort**:
The **prescribed** Effort on an Exercise Prescription — the plan's "aim for RPE 8 / leave 2 in reserve" target. A plan value, carried across Duplicate, Redeem, Share, and Substitution and left unset by Capture. Distinct from the *logged* Effort (what the user actually felt, on the record) and, in v1, **descriptive**: it feeds the Scheme Preview and the UI but is **not** a Progression input — stepping stays a function of the record, never the plan (ADR-0066).
_Avoid_: Prescribed RPE (bare), expected RPE (reads as a prediction of how the set will feel, not a target), effort goal, intensity target

**Exercise Note**:
An optional free-text coaching cue on an Exercise Prescription — a plan-side note about *the movement* ("pause on the chest", "brace hard"). Nullable, length-capped, and HTML-escaped at the write boundary; carried with the Prescription across Duplicate, Redeem, Share, and Substitution, and left unset by Capture (ADR-0065). Distinct from a Set Note, which records what happened on one performed set, and from an Exercise's Execution Steps.
_Avoid_: Comment, cue (bare), instructions (those are Execution Steps)

**Set Note**:
An optional free-text note on a **Logged Set** — a record-side remark about one performed set ("felt easy", "left knee twinge"). Nullable, length-capped, HTML-escaped, part of the *record* and editable through Log Correction. Distinct from an Exercise Note, the plan-side cue for the movement; there is no whole-Session note in v1.
_Avoid_: Comment, log comment, remark

**Provenance**:
How a catalog Exercise came to exist and how far it can be trusted: `curated` (reviewed by a human, trusted), `ai_generated` (invented by the AI, unvalidated), or `user_entered` (typed by a user when logging an ad-hoc movement with no AI call — the least-validated tier, born with only a name). No **automated** path ever mutates it — Enrichment fills a movement's fields but never changes its Provenance, so AI-filled content on a `user_entered` movement stays `user_entered` and never masquerades as human-reviewed. The **one** path that changes it is a deliberate **admin** act: an admin (the curator) may promote a reviewed movement to `curated`, or correct/demote one, as an explicit, audited action — never a side effect of editing the Exercise's other fields (ADR-0075). Carried on every Exercise so unvalidated content can be flagged, audited, and later enriched, merged, or corrected — important given the domain's caution around injury, rehab, and postpartum cases. A different axis from Catalog Completeness, which is *content presence*, not *trust*.
_Avoid_: Source, origin, verified flag

**Catalog Completeness**:
Whether a catalog Exercise meets the shared quality bar, expressed as a **read-time projection** over its populated fields — never a stored flag — in three states: **Stub** (name only), **Listable** (has a description, a non-empty targeted-muscle list, and at least one Execution Step), and **Enriched** (additionally carries the Primary/Secondary split, difficulty, precautions, and an Exercise Image). Measured **provenance-blind** — a `curated`, `ai_generated`, or `user_entered` Exercise is held to the same yardstick, so even a curated seed can read as sub-bar. A distinct axis from Provenance, which is *origin and trust*, not *content presence*. An **internal/ops axis, not a user-facing signal** (ADR-0041, revised for issue #7): the tiers never render on a user-facing catalog/library/detail surface and the field is absent from those API responses. Internally it stays load-bearing — the `curated → completeness → name` catalog **ranking** key and the input that tells **Enrichment** which movements are sub-bar — and it surfaces to people only as an aggregate catalog-health readout in the **admin** Catalog Enrichment section.
_Avoid_: Quality score, completeness flag/column, verified (that is Provenance), rating, completeness badge (it is not a user-facing badge)

**Enrichment**:
The act of lifting a catalog Exercise toward the quality bar — filling its description, targeted muscles, and (at the Enriched tier) the Primary/Secondary split and difficulty. Runs **out-of-band, never on the write path** (creation stays AI-free, ADR-0002): asynchronously when a Stub is first minted, and by a human-triggered batch that backfills the existing catalog. It **never changes Provenance** and **never writes precautions or an Exercise Image** — those are curator-only, because a fabricated safety note or a wrong illustration is actively dangerous, not merely low-quality (ADR-0041).
_Avoid_: Enrich-on-write, backfill (bare — that is one trigger), promotion (it never promotes Provenance)

**Retire**:
The **admin** act of hiding a catalog Exercise from discovery without destroying it — a **reversible soft tombstone** (ADR-0076). A Retired Exercise disappears from every *discovery / candidate* surface — Browse the Catalog, the Library pick widget, equipment facets, Substitution candidates, an Exercise Detail's variations/alternatives, and the Enrichment scan — yet stays **fully resolvable by id**, so every Exercise Prescription, Logged Set, and Relationship that already references it is untouched (references are by id, and settled record is never rewritten — ADR-0020). Only an admin retires, and only an admin **un-retires** (a clean restore to discovery); retirement is never a side effect of any other path, and an AI-generated or user-typed movement whose name collides with a Retired one **reuses that row without resurrecting it**. Distinct from a hard **catalog delete** — the permanent removal of an Exercise that is *both Retired and wholly unreferenced* (retire-then-delete), the catalog counterpart of a Session **Delete**'s no-Logged-Session guard (ADR-0063). The one act that removes an Exercise from users' view; the shared, curator-facing cousin of the per-user **Delete** and **Remove**.
_Avoid_: Delete (that is removing a standalone Session, and the unreferenced-only hard delete of an Exercise), Remove (that is withdrawing an Exercise Prescription from a Session), Archive, Deactivate, hide (bare), soft-delete

**Exercise Image**:
An optional illustrative picture for a catalog Exercise, shown on Exercise Detail. **Curated-source only and never AI-fabricated** — anatomically misleading generated imagery is a safety hazard in an injury/rehab-cautious domain — and part of the Enriched (gold) tier, so its absence never holds a movement below the Listable bar. User uploads are deferred (ADR-0041).
_Avoid_: Photo, thumbnail, media, AI-generated image

**Workout Signature**:
A Session's recognizable generated **cover mark** — a small geometric "sigil" (a base polygon plus a constellation of nodes) that identifies the Session at a glance wherever it appears (Home hero, My Sessions, Train, Session detail). Purely presentational and **deterministic in the Session id alone** (the one identifier present on every surface), with the node count from the Exercise count, so the same Session renders the same mark everywhere and two Sessions — including two same-named "Calisthenics" — read as two distinct marks. Its fill is the Skin-aware **Training Type** accent and is **always shown beside the Training Type label** (colour is never the sole carrier). Never AI-fabricated and never an anatomical picture (contrast **Exercise Image**); it is drawn from local SVG, so it needs no storage, no generation, and no network.
_Avoid_: Cover image, avatar (that is the user's **Avatar**), logo, thumbnail, identicon, AI-generated image

**Variation**:
A catalog Exercise that is the *same* movement pattern as another, scaled in difficulty or execution (knee push-up is a Variation of push-up). Modeled as a typed relationship between Exercises.
_Avoid_: Progression, regression, scaling (as the relationship name)

**Alternative**:
A catalog Exercise that achieves a *similar* training effect or targets the same muscles as another, used when equipment is missing or the movement is contraindicated (goblet squat as an Alternative to barbell squat). Modeled as a typed relationship between Exercises — distinct from a Variation.
_Avoid_: Substitute, replacement (as the relationship name)

**Substitution**:
The act of swapping one Exercise Prescription's Exercise for a Variation or Alternative within the user's own Session copy. Resolved lookup-first over catalog relationships (filtered by the Available Equipment, constraints, and goal), falling back to AI only when no suitable link exists. When the new Exercise needs different equipment, the Load is re-expressed for it rather than carried over, and the Prescribed Original is kept so the swap can be undone (ADR-0143). Unlimited and distinct from Regeneration.
_Avoid_: Swap, replace (as the domain term)

**Equipment Substitution**:
A Substitution run in one batch over every Exercise Prescription of a Session that the user's chosen Available Equipment cannot support, so the Session keeps training the same Muscle Groups with the equipment actually at hand. It edits that one un-performed Session in place; it is not a new Session and not a Regeneration (ADR-0143).
_Avoid_: Equipment Swap, alternative session, substitute session, regenerate for equipment

**Prescribed Original**:
The Exercise, Load, and Progression Scheme an Exercise Prescription carried before its first Substitution — what the plan prescribed. A plan-side snapshot on the user's own copy: never carried into Duplicate, Share, Redeem, or Adopt copies, and kept unchanged through later Substitutions (ADR-0143).
_Avoid_: Swapped-Out Prescription, previous exercise, undo history

**Restore**:
The act of putting a substituted Exercise Prescription back to its Prescribed Original, Load and Progression Scheme included. Offered only where Substitution is: never on a performed Protocol Session (ADR-0143).
_Avoid_: Undo, revert, un-substitute

**Insert**:
The act of a user **hand-authoring a new Exercise Prescription into their own standalone Session**, in place and with **no AI call** — picking a catalog Exercise and its sets, Quantity, rest, tempo, and Load, appended at the end as a **solo (non-Superset)** Prescription in v1. Edits the *plan* only: it never reaches the *record*, so a Session's past Logged Sessions are frozen (plan/record separation) and only **future** performances see the added movement — the same in-place plan-edit semantics as **Substitution**, which swaps a Prescription rather than adding one. **Session Provenance is immutable origin and unchanged**: inserting into an `ai_generated` Session leaves it `ai_generated`, so Generation Feedback and Regeneration stay available (hand-adding a Prescription never makes a plan's content "wholly user-authored"). Offered on **standalone Sessions only** (generated or Hand-Authored); adding a Prescription to a Protocol-member Session goes through the Builder's tail-gated **Deploy** instead (ADR-0051). Distinct from **Substitution** (swap, not add), **Regeneration** (AI replacement of non-kept Prescriptions), and **Deploy** (the Protocol tail-edit commit).
_Avoid_: Add (bare), Append, Substitute (that is the swap), Insert a Session (that is a Builder/Deploy tail edit)

**Remove**:
The act of a user **withdrawing one Exercise Prescription from their own standalone Session**, in place and with **no AI call** — the symmetric partner of **Insert**. Edits the *plan* only: it never reaches the *record*, so a Session's past Logged Sessions are frozen (plan/record separation) and only **future** performances drop the withdrawn movement. The surviving Prescriptions are re-numbered into a contiguous sequence, and a **Superset** left with a single member is dissolved to a **solo** Prescription (a lone tagged member is not a Superset). A Session must keep at least one movement, so the **last remaining** Prescription cannot be removed. **Session Provenance is immutable origin and unchanged**: removing from an `ai_generated` Session leaves it `ai_generated`, so Generation Feedback and Regeneration stay available. Offered on **standalone Sessions only** (generated or Hand-Authored); removing a Prescription from a Protocol-member Session goes through the Builder's tail-gated **Deploy** instead (ADR-0052). Distinct from **Substitution** (swap, not remove), **Insert** (add, not remove), and **Deploy** (the Protocol tail-edit commit).
_Avoid_: Delete, Drop, Withdraw (bare), Remove a Session (that is a Builder/Deploy tail edit)

**Edit**:
The act of a user **rewriting the whole plan of their own standalone Session in place**, with **no AI call** — opening it in the Hand-Authored editor to reorder movements, change their sets, target, rest, tempo, Load, Set Type, Target Effort or Note, group Supersets, add or drop movements, and change the Training Type, then saving it back over the same Session. The Session keeps its id, Session Name, Author, Favorite and lineage, and **Session Provenance is immutable origin and unchanged**. Each movement's chosen **Progression Scheme** rides through untouched; one the edited Load no longer fits falls back to the default. Edits the *plan* only: past Logged Sessions, and the Completion Outcome stored on each, are frozen (plan/record separation), and only **future** performances see the change. Offered on **standalone Sessions only**; a Protocol-member Session is edited through the Builder's tail-gated **Deploy** (ADR-0133). The general form of **Insert** and **Remove**, which stay as the one-step add and withdraw. Paired with **Duplicate** to make a variation: duplicate, then Edit the copy.
_Avoid_: Modify, Update (as the domain term), Edit history (that is a record correction), Edit a Protocol (that is Deploy)

**Live Session**:
A single performance of a Session while it is underway — after the user starts training, before it becomes a Logged Session. The transient, in-flight precursor to a Logged Session: it holds the sets done so far, which set is current, and how long the workout has been running. It is a *record being built*, never a plan. It becomes a Logged Session when the user finishes — or is automatically ended as Incomplete after a prolonged gap of inactivity, so a recorded Session Duration never counts time the user was away.
_Avoid_: Active Session, active plan, workout in progress

**Logged Session**:
A record of the user performing a Session on a specific date. One Session can have many Logged Sessions over the course of a Protocol.
_Avoid_: Completed session, history entry

**Logged Set**:
A record of one actual set the user performed — the real Quantity, Load, and perceived difficulty — within a Logged Session. A "set" is not exclusively a strength concept: one 800 m interval of a running session is a Logged Set exactly as one set of eight squats is.
_Avoid_: Result, performance entry

**Completion Outcome**:
Whether a Logged Session is **Completed** or **Incomplete** — a property of the record itself. Completed when every prescribed set of the Session was attempted, regardless of the reps or load achieved; Incomplete when any prescribed set was left un-attempted. A **warm-up** set never counts toward this verdict, so skipping a warm-up never makes a Session Incomplete (ADR-0144). A set ground out to zero reps is still *attempted*, so missing reps or training to failure never makes a Session Incomplete — only un-done prescribed work does. Only a Completed Logged Session advances a Protocol to its Next Session; an Incomplete one leaves that Session as next and must be retried by running the whole Session again.
_Avoid_: Failed, partial, abandoned (as the domain term); status

**Session Duration**:
The elapsed active time of a Logged Session — measured from when the user starts training to their last recorded activity, deliberately excluding any prolonged idle gap so the figure reflects time actually training, not wall-clock time with the phone locked. Known only when the performance was tracked live; absent when a performance is logged after the fact. It is the honest basis a future average-workout-time figure would build on.
_Avoid_: Elapsed time, workout length, wall-clock time

**Deploy**:
The atomic commit of a Builder edit — the whole staged reshaping of a Protocol's **un-performed tail** (added, removed, or **reordered** Sessions — the latter within a Week and across Week boundaries — reshaped weeks and per-week counts, hand-authored Exercise Prescriptions, and the Protocol name) validated and written in one call, or **rejected whole with nothing persisted** so a rejected edit names its offending item(s) and leaves the plan untouched. It only ever reaches the un-performed tail; the performed prefix passes through **byte-for-byte** and its Sessions are re-enumerated into contiguous positions after it (ADR-0020/0021). Touches the *plan*, never the *record*. Distinct from **Adopt** (which *creates* a Protocol by deep-copying a generation) and from **Progression** (which adjusts a single recommended Load); the one act that commits a Builder edit.
_Avoid_: Save, publish, apply, submit

**Calibration**:
A **relative offset from a Protocol's authored values** — never a position on a scale and never an absolute figure — that re-pitches how hard its **un-performed tail** asks the user to work. The act is **Calibrate**: the user supplies the *direction* (easier / harder) and the system supplies the *magnitude*, resolved with **no AI** from the **Effective Fitness Level** band for that Training Type (which sets the step size, by fixed increments per band — never percentage math on free-text Loads) and from the user's recent record (which decides *which* lever moves: recent **Incomplete** Completion Outcomes mean capacity ran out, so easier drops a **set**; **Completed** at high logged **Effort** means easier moves **Load**). Available from a user's first day — the Fitness Profile alone is a legitimate basis, and the record sharpens it rather than licensing it. The levers are **Load**, prescribed **Quantity**, sets, rest, and **Target Effort** for coherence; **never Exercise selection**, because **Progression** never auto-swaps a movement and a swap stays a user-initiated **Substitution**. Held as a **single stored integer on the Protocol** — a user *choice*, the same species as a **Progression Scheme** selection or a **Favorite**, not a derived ledger (ADR-0018) — **clamped −3…+3** and anchored at the **Next Session**, so one act re-pitches the whole remaining plan; because the offset is *relative*, the generation's own week-to-week shape, deload weeks included, survives at every Calibration. The resolved values are **materialised** onto the un-performed Prescription rows, so **Progression** then steps from the calibrated base and there is no second overlay to order — the accepted cost being that a Calibration is **not exactly reversible** (resolution reads mutable state and the floors clip), and that the clamp bounds *intent*, not cumulative magnitude. Touches the *plan* only: XP, Streak, Personal Records and every other read-time projection of the record recompute unchanged, and the **performed prefix is never rewritten** (ADR-0020) — so its reach shrinks as the user trains. Work arriving later follows one rule — **the resolver applies to numbers the system chose, never to numbers the user typed**: a **Substitution** swaps only the movement and keeps the Prescription's numbers, so the replacement inherits the standing Calibration by construction, while a hand-authored Prescription is persisted verbatim. Allowed in **both directions** for a user with a **Sensitive Constraint**, with a caveat rather than a refusal (ADR-0058's precedent); **Readiness** remains where caution is spoken. Protocol-member Sessions only in v1, though the mechanism is provenance-blind. Distinct from **Deploy** (which reshapes the tail), **Progression** (automatic, per-Prescription, load-only, read-time), and **Regeneration** (AI replacement of a Session's *content*) — ADR-0111.
_Avoid_: Difficulty, difficulty level, calibration score, intensity, Fitness Level (Declared or Effective — that is the per-training-type ability score a Calibration *reads*, not what it is), scaling, deload (that is a week the generation authored)

**Log Correction**:
The act of a user editing or deleting one of their own Logged Sessions after the fact — fixing, removing, or **adding** its Logged Sets, and fixing its date, duration, or (plan-less only) training type, or removing a mis-logged performance entirely. An **added** Logged Set may record **any catalog movement**, including one the plan never prescribed ("I also did dips") — the record is what the user *did*, not a mirror of the plan; such an off-plan set **never changes the Completion Outcome** (it is not *prescribed* work, so a Completed Session stays Completed) and **never trips the contiguity gate** (adding attempted work cannot un-settle a later Session). Touches only the *record*, never a plan: XP, Personal Records, Streak, Achievements, and Protocol advancement are read-time projections that simply recompute, and the performance's Performed Body Weight is carried forward from the record, never re-read from the now-changed Profile. It is the first act that mutates the record (Progression and the Builder's tail-edit touch the plan). Refused only when it would un-settle a Session that a later performed Session depends on, so the performed sequence stays gap-free.
_Avoid_: Edit history, amend, revise, log update

**Reopen**:
The act of a user returning a **completed set of a Live Session to un-attempted**, so it can be corrected and completed again — the mid-performance remedy for a mis-tap or a mistyped Load. Available on **any** completed set at any point **before the finish**, because until then nothing has left the device: the whole Live Session is a draft (ADR-0012). The reps, **Load** and **Effort** already entered are **kept**, so the user corrects from what they typed rather than re-entering it; the set becomes **pending** again, which is a genuine un-attempted set — it leaves the finish payload, drops progress, and returns the **Completion Outcome** to Incomplete until it is redone. Purely **client-side** and ephemeral, like everything about a Live Session, and it never moves the **current-set pointer**: the pointer is forward-only, so reopening a set the user has physically left never sends the screen back to it (ADR-0089). Re-completing a reopened set restores the performance exactly, so a Reopen is its own undo. Distinct from **Log Correction** (which edits a **Logged Session** *after* the finish — a destructive, server-side write against settled record) and from **Skip** (which leaves a set un-attempted without ever completing it).
_Avoid_: Undo, Uncomplete, Unfinish, Edit set, Log Correction (that is the post-finish act)

## Profile

**Fitness Profile**:
The user's current state, used to personalize generation — gender, age, height, weight, Declared Fitness Level (per training type), training habits, Default Equipment, constraints, and recent-workout context. A mutable snapshot of "now"; metric history (e.g. weight over time) lives in progress records, not in versioned Profile rows. The **Effective Fitness Level** is never part of it — it is a read-time projection served beside **Operator Level**, so a Profile save can never write a derived level back into the declared baseline (ADR-0018/0112). A generation request may state its own Available Equipment, which replaces the Default Equipment for that generation.
_Avoid_: Account, user data, settings

**Default Equipment**:
The kit a user records on their Fitness Profile as normally available — a saved list that serves as the base Available Equipment for their generations. It is a stored preference, not a per-generation choice: a request that states no Available Equipment inherits it.
_Avoid_: Available Equipment (that is the per-generation set), gear, kit

**Available Equipment**:
The equipment a single generation actually runs with. A generation request may state its own Available Equipment — which replaces the Default Equipment for that generation — or leave it unstated, in which case the Default Equipment applies. Stating *no* equipment is itself a choice (bodyweight only), distinct from leaving it unstated, so a user with saved Default Equipment can still request a bodyweight-only plan.
_Avoid_: Default Equipment (that is the saved base), equipment (bare)

**Equipment**:
A coarse, curated **canonical name** for a piece of training kit — drawn from a **fixed, curated set** (never AI- or user-invented, the same species as **Muscle Group**, **Training Type**, and **Progression Scheme**) — that the free-text equipment strings on a **Fitness Profile**'s Default / Available Equipment and on a catalog Exercise's required equipment roll up into, so "barbell" and "barbells" read as one option. Like **Muscle Group**, **Movement Pattern**, and **Catalog Completeness**, *classification* is a **read-time projection**: a curated alias map resolves each free-text string to its canonical Equipment, never a stored column and never a migration, re-derived for free as equipment strings change (ADR-0077). Separately, when a **new** catalog Exercise is minted, its equipment *values* are normalized to canonical form at the write boundary (input validation, still no column and no migration) so the noise never enters the shared catalog at the source — a string no alias claims is kept **verbatim** so nothing novel is dropped and a later alias-map fix can still re-bucket it (ADR-0077, amended). A string no alias claims falls into an explicit **Unmapped** ("Other") bucket rather than being silently dropped — the same honesty as leaving a muscle **Unclassified** or a movement **General**. **User-facing**: it is the canonical option set behind the Exercise-catalog equipment facet and the Fitness Profile's equipment multi-select; free-text entry stays allowed (it maps, or falls to Unmapped), but discovery and filtering group by the canonical set. A **discovery / filter** axis only — canonicalization steers no generation input or cache key beyond the equipment strings already present (generation still reads the raw list, and Default-vs-Available fallback is unchanged — ADR-0038). Distinct from **Default Equipment** (the saved base list) and **Available Equipment** (the per-generation set): those are *which* kit a user has; this is the *canonical vocabulary* those lists are read through.
_Avoid_: Gear, kit (those are the free-text lists), equipment type, machine (a specific model is preserved only when it changes exercise compatibility)

**Declared Fitness Level**:
The 1–10 score of their own ability a user **states about themselves** on their Fitness Profile, held **per training type** — a user can declare Level 8 at strength training and Level 2 at yoga. It is a stored preference, the same species as **Default Equipment**: a mutable snapshot of "now", always the user's to edit, and the one level ever *written* about them (ADR-0018 — nothing derived is stored). It is the **floor** of the Effective Fitness Level: the app never reads a user as less able than they say they are.
_Avoid_: Effective Fitness Level (that is the read-time projection), Operator Level (that is account-wide *investment*, not per-type ability), beginner/intermediate/advanced (as the stored value)

**Effective Fitness Level**:
The level a single read actually runs with — the **read-time projection** behind the level dimension of the generation cache key and behind the **Calibration** band for that Training Type. It is the **Declared Fitness Level plus net recent evidence**, never below the Declared level and capped at the top of the 1–10 scale. Evidence is read from a **window of the most recent Logged Sessions of that Training Type**, counted in **sessions** and never in days (there is no "today" — ADR-0001): a Session counts for the user when it is **Completed**, **at least one of its sets is rated**, and every rated set sat at low **Effort** — all three, so a Session with nothing rated is never credited for mere adherence; an **Incomplete** Session, or any set rated at near-maximum Effort, counts against. An unrated set **abstains** rather than voiding its Session. Credit is therefore **withdrawable** — it decays out of the window and a run of strained Sessions cancels it — but it never breaches the Declared floor. Never stored and never written back to the Fitness Profile (the same species as **Operator Level**, **Streak** and a **Personal Record**): it is recomputed from the record on every read, so correcting a mis-logged Session corrects the level in the same instant (ADR-0112).
_Avoid_: Declared Fitness Level (that is the stored base), Operator Level (that is account-wide *investment*, not per-type ability), difficulty, effective level (bare)

**Fitness Level**:
The umbrella concept the **Declared Fitness Level** and the **Effective Fitness Level** are both readings of: a 1–10 score of the user's ability, held and read **per training type** — never one figure for the whole account. Use the bare term only where the distinction genuinely does not matter; where a reader could ask "the one the user typed, or the one the app planned with?", say **Declared** or **Effective**. The 10-point scale is deliberate: it keeps the cache-key dimension small and discrete while letting a user advance one notch at a time (ADR-0004).
_Avoid_: Level (bare), Operator Level (that is the account-wide XP tier), skill, rank

**Progression**:
The deterministic, no-AI adjustment of an Exercise Prescription on the user's own copy, computed **read-time** from Logged Sets, leaving the cached artifact untouched. It is governed by the Prescription's chosen **Progression Scheme** (defaulting to **Double Progression**); the term names both the *act* of stepping and, loosely, that default scheme. Two rules hold across **every** scheme, never a per-scheme choice: it **never auto-swaps** a movement — at a pure-bodyweight rep ceiling it *suggests* a harder **Variation** rather than growing reps without bound, and the swap stays a user-initiated **Substitution**; and it never reads a clock (there is no calendar — ADR-0001). The primary mechanism by which recommendations adjust over time.
_Avoid_: Progress (the records), adaptation

**Progression Scheme**:
The named stepping strategy that governs one Exercise Prescription's **Progression** — drawn from a **curated, fixed** set (never user- or AI-authored, the same species as **Training Type**, **Muscle Group**, and the **Skin** catalog). Each scheme is a deterministic, read-time function of the user's Logged Sets; the v1 set is **Double Progression** (the default — rep-ceiling-at-low-effort steps load or bodyweight reps), **Greyskull-style Linear** (per-session load step with an AMRAP set and a deload-on-failure reset; loaded movements only), **Session-Count-Based** (steps unconditionally every N-th performed exposure — the calendar-free reinterpretation of "time-based", never a clock), and **Static** (never auto-steps; holds the plan's authored values). Held **per Prescription** as a stored user *choice* (the same species as **Favorite**, not a derived ledger — ADR-0018), consulted by the read-time overlay; an unset Prescription inherits the global default. Selecting a scheme incompatible with a Prescription's **Load** kind is **rejected** (Greyskull on a pure-bodyweight movement), never silently substituted. Chosen as a **plan** edit (the **Builder** for a Protocol member, in place for a standalone Session — no AI), carried faithfully across **Duplicate**, **Redeem**, and **Share**, and touching no *record*. Reversible: switching or clearing a scheme is a clean restore, and **Static** is the honest home for "stop auto-progressing this movement" (ADR-0064).
_Avoid_: Progression system/model, progression type, rule, algorithm, periodization

**Scheme Preview**:
A **read-time projection** that renders a Prescription's chosen Progression Scheme, together with its current reps and Load, as one plain-language sentence — "Do 3×8–12; when every set reaches 12 at RPE ≤ 8, add 2.5 kg next time." Never stored (the same species as Tempo's phase expansion and three-state label), computed per Prescription, and surfaced wherever a scheme is chosen (the Builder, or a standalone Session's in-place edit). It *describes* the scheme's stepping rule; it prescribes nothing and touches no record (ADR-0064/0065).
_Avoid_: Progression description, explanation, rule text

**Prescription Summary**:
A **read-time projection** over an Exercise Prescription that renders, as compact chips, only the *advanced* values that differ from their default — **Tempo** (as its three-state label), **Rest**, **Target Effort**, a non-**working** **Set Type**, and the *presence* of an **Exercise Note** — so a plain working set summarizes to nothing at all. Never stored (the same species as Tempo's three-state label and the **Scheme Preview**), computed per reader, and shown on a Prescription editor's collapsed form to stand in for the advanced fields it hides. The **Progression Scheme** is deliberately **not** part of it — the Scheme Preview sentence stands on its own line whether the editor is collapsed or open. For a Prescription grouped into a **Superset**, Rest is the group's, so a member's summary never carries a rest chip; the group's round-rest is summarized on the Superset container instead.
_Avoid_: Prescription card (that is the whole editor), badge (that is the visual of one chip), stored/denormalized summary, "advanced values" (bare)

**Preference / Limitation**:
A non-medical constraint that steers exercise selection ("no running", "no jumping in the apartment", "avoid overhead but not injured"). Influences generation but does **not** trigger the safety cache bypass. Distinct from a Sensitive Constraint.
_Avoid_: Constraint (bare), restriction

## Generation & Reuse

**Generated Protocol / Generated Session**:
The immutable AI output produced for a given set of normalized parameters, stored in the cache and shareable across users. Never mutated. The source content from which a user's own Protocol or Session is made.
_Avoid_: Template, cached protocol (loosely), Generated Program

**Curated Protocol**:
An immutable Protocol written by a person and signed off by a named reviewer before release, offered to every user beside AI generation as a known-good plan to Adopt. Drawn from a small, closed set that ships with the product (never AI- or user-authored), named for what it does rather than after any branded program, and built only from existing Progression Schemes. A Protocol adopted from one carries `curated` **Session Provenance** and remembers which Curated Protocol, and which version of it, it came from — its **curated lineage**, read as "Based on <name>" (ADR-0130). Like Provenance, the lineage is immutable: Adopt writes it, Duplicate and Redeem carry it forward unchanged, and a later version of the Curated Protocol never re-syncs an existing copy. The wave Curated Protocol takes a recent **working set** (weight × reps) per main lift instead of a starting weight, and computes every week's absolute Load from it once at adopt time; its weeks repeat in **cycles**, a block of weeks *inside* the Protocol (never a name for the Protocol itself), each adding a fixed increment whether or not the reps were hit (issue #693). A Curated Protocol's Session may be typed and timed apart from it, as the strength and running one's `cardio` run Sessions are; the record is typed by the Session, never by the Protocol alone (ADR-0130 amendment).
_Avoid_: Program, Template, Preset, Routine, Library (that is the Catalog pick widget), Generated Protocol (that is AI output)

**Adopt**:
The act of taking a Generated Protocol, a Generated Session, or a **Curated Protocol** and deep-copying it into a user-owned Protocol or Session that the user logs against, swaps exercises in, and edits. Mutations only ever touch the user's copy. A copy adopted from a Generated artifact also takes Generation Feedback and Regeneration; one adopted from a Curated Protocol does not. A user with a Sensitive Constraint who adopts a Curated Protocol receives it **set aside** with a caveat, never made Current.
_Avoid_: Assign, instantiate, clone, Import

**Duplicate**:
The act of a user deep-copying a **Session they already own** into a new **standalone** Session — a reusable *plan*, never a record. Copies the source's Exercise Prescriptions, Supersets, and per-set sets/reps/rest/tempo/Load faithfully, and carries the source's **Session Provenance and curated lineage forward unchanged** (an `ai_generated` Session stays `ai_generated`, so Generation Feedback and Regeneration remain available on the copy; a `user_authored` one stays `user_authored`). The copy carries **no Logged Sessions** (plan/record separation) and **no Protocol position** — a Protocol-member Session's Week/Day/position are dropped so the copy stands alone. The source is untouched; mutating either copy never affects the other. Unlimited. Distinct from **Adopt** (which copies an *immutable Generated* artifact, not a user's own Session), **Deploy** (which commits a Builder tail-edit into a Protocol), and **Substitution** (which swaps one Exercise).
_Avoid_: Clone, copy (bare), Adopt (that is the Generated-artifact copy), Capture (that is the record→plan promotion), template

**Capture**:
The act of a user turning one of their own **plan-less Logged Sessions** (an ad-hoc record, no `session_id`) into a new **standalone Session** — a reusable *plan* synthesized from what they actually performed. Crosses the plan/record line the opposite way from Duplicate: Duplicate copies an existing Session (*plan → plan*); Capture turns a plan-less *record into a plan* (*record → plan*). Because it authors a fresh plan from a record that had none behind it, the result is always a `user_authored` Hand-Authored Session — never `ai_generated` (contrast Duplicate, which preserves the source's Provenance). The synthesized plan carries the performed exercises, per-set counts, and loads forward as an editable seed; **rest, tempo, and Supersets are left unset** — the record never captured them — for the user to finalize before saving. The source record is left plan-less and **untouched**: Capture spawns a plan *alongside* it, never converts or re-links it, and the new plan carries **no Logged Sessions** (plan/record separation). Offered only on a plan-less record; a plan-backed record reuses its plan through **Repeat** instead.
_Avoid_: Promote, convert, save-as-plan (bare), Duplicate (that is the plan→plan copy), Adopt

**Repeat**:
The act of running one of a user's own **plan-backed** Logged Sessions again by returning to its **existing source Session** (the plan) — where the user can Start a new Live Session or Log it after the fact. **No copy is made and nothing new is authored**: Repeat is pure navigation back to the source plan, touching neither plan nor record. It is the record-side "do this workout again," reachable from the record (History); a plan-less record has no plan to return to and offers **Capture** instead, so the two are mutually exclusive. Distinct from **Duplicate** (which forks a *separate editable copy* of a Session for divergent editing), **Adopt** (which copies an immutable Generated artifact), and **Capture** (record→plan). Because it reuses the one shared source plan, later edits to that plan are seen by every Repeat — unlike Duplicate, which forks an independent copy.
_Avoid_: Redo, re-run (bare), Duplicate (that forks a copy), Clone, Adopt

**Sensitive Constraint**:
A profile condition that demands extra caution — injury, rehabilitation, postpartum, or a flagged medical limitation. A user with any Sensitive Constraint is never served a shared/cached Generated Protocol; the system always generates fresh so postnatal/rehab caution can be applied. Shared content that is never generated — a redeemed Session or an adopted **Curated Protocol** — is allowed with a caveat that it is not tailored to their constraints, and is never made Current automatically.
_Avoid_: Restriction, limitation (generic)

**Warm-up Suggestion**:
A short, AI-proposed set of general mobility and activation drills for the muscles a Session works, offered before its first working set and shown to the user to **Add**, **Discard**, or **Regenerate**. It is a proposal, not yet part of any plan: once added, it is just ordinary Exercise Prescriptions with the **warm-up** Set Type at the front of that one Session, forming its **Warm-up** Section (ADR-0144). Distinct from ramp-up sets, which are lighter sets of the Session's own lifts.
_Avoid_: Warm-up routine, warm-up plan, warm-up program

## Session Library & Sharing

**My Sessions**:
The user's personal library of their **own standalone Sessions** — the destination, reached from **Train**, where saved workouts are **searched** (case-insensitive over **Session Name**, the derived fallback label — so an unnamed Session, and any Session's creation date, is still findable — and **Training Type** in v1), filtered from a **facet rail** shared with **History** (ADR-0141: **Favorite**, any number of **Training Types** drawn only from the types actually present, and one **Exercise** the plan prescribes, each option counted and all combined with the search), and reopened to run again. Each row also carries its **Exercise Prescription count** (the plan's "N exercises"), its **Logged Count** (the performances — so a user spots at a glance which Sessions they have already trained), the date it was **last trained** (its newest performance, a read-time projection over the record — absent when never performed) and a preview of its first three **Exercise Prescriptions** (the plan, never the last record), shows a row title of the **Session Name** or, when unnamed, the creation date alone (the Training Type reads off the row's badge, not the title), and offers **Delete** on a Session with no logged training. Favoriting is toggled in place from the row. A row renders as the same Session card **Recent Sessions** uses (ADR-0134): the whole card opens the Session, Start runs it, and Favorite / Delete sit behind its ⋯. A read surface over the user's owned standalone Sessions only — never Protocol-member Sessions or Protocols — and it lists *plans*, never records. Distinct from **Browse the Catalog** (movement discovery, not the user's plans) and from **History** (the record side).
_Avoid_: Library (that is the Catalog pick-mode widget), My workouts, Saved workouts, Session list

**Recent Sessions**:
A **read-time projection** on **Train** of the user's up to **five** most-recently-**performed** standalone **Sessions**, each offering a one-tap **Start** (straight into a **Live Session**). Ordered by performance recency and **deduped to distinct plans**: the same Session performed repeatedly appears once, at its newest performance. Drawn from the **record** (**Logged Sessions**, newest `performed_on` first) but listing **plans** — a **plan-less** record is skipped (it has no plan to Start; it offers **Capture** from History instead), and a **Protocol-member** Session is excluded (standalone-only, like **My Sessions**). Each row previews the plan's first three **Exercise Prescriptions** — the *plan*, never the last record, because Start runs the plan. Each row is the same Session card **My Sessions** renders (ADR-0134), so it too opens the Session on a tap and offers Favorite behind its ⋯. The proactive, Train-side cousin of **Repeat**; never a stored list.
_Avoid_: Recent workouts, history (that is the record side), last sessions (bare), recently played

**Delete**:
The act of a user **permanently removing one of their own standalone Sessions** — a hard delete of the *plan*, offered from **My Sessions** and on the Session itself (beside Rename / Favorite / Share). Allowed **only when the Session has no Logged Session** referencing it: a performed Session is settled record and is never deleted (plan/record separation), so the moment any performance exists — Completed *or* Incomplete — the plan is permanent. Standalone-only (a Protocol-member Session is never deleted here; a whole Protocol is deleted only when un-started — see Current Protocol) and owner-only. Removes the Session together with its plan-side dependents — Exercise Prescriptions, the Favorite marker, Generation Feedback, and Share Links — while every already-**Redeem**ed copy stays independent and untouched (ADR-0063). Its enabling condition is surfaced as the **Logged Count**: a Session shows a count iff it cannot be deleted. Distinct from **Remove** (withdraw one Exercise Prescription, not the Session) and from a superseded Protocol being **set aside** (records intact, not removed).
_Avoid_: Archive, Discard, Abandon (those imply a preserved/hidden state — a deletable Session has no record to preserve), Remove (that is the Prescription withdrawal), Trash

**Logged Count**:
A **read-time projection** over the *record*: the number of **Logged Sessions** (performances) a user has recorded against one of their Sessions — counted across **every Completion Outcome** (an Incomplete performance is still logged training, the same basis Streak and XP count on), never a stored counter (ADR-0018). Surfaced on each **My Sessions** row to let a user identify at a glance which Sessions they have already trained, and it is the exact fact the **Delete** guard reads — a Session is deletable iff its Logged Count is zero. Counts *performances*, not **Logged Sets** (which would over-count a single workout). A plan-less Logged Session carries no Session id and so contributes to no Logged Count.
_Avoid_: Session count, times performed (loosely), history count, log total

**Session Name**:
A **user-given name** on a standalone Session, editable at any time (the act the user calls "rename"). **Nullable and never backfilled**: a generated or adopted Session is born unnamed and read paths fall back to a derived label (Training Type + date), the same pattern as a Protocol's name. Touches the *plan* only — renaming never reaches a Logged Session — and is carried **verbatim** across **Duplicate** and **Redeem**, so two identically named Sessions may coexist (identity is by id, not name).
_Avoid_: Title (that is the internal Protocol-member label), label, caption

**Favorite**:
A **stored, per-user** marker flagging one of a user's own standalone Sessions as a favourite, used to **filter My Sessions**. A user *preference* — the same species as a **Progression Scheme** selection or an **Interface Preference**, which the domain deliberately stores — **not** a read-time projection: the no-stored-ledger rule (ADR-0018) governs *derived* facts (XP, Streak, PRs), never user choices. Per-user and **per-copy**: never carried across **Duplicate** or **Redeem**, so a redeemed copy starts un-favorited for its new owner.
_Avoid_: Star, bookmark, like, saved (bare)

**Author**:
The **human who first created** a Session's plan — surfaced on the Session as its author ("by <name>"). A distinct axis from both the **Owner** (the user who currently holds the row, `clerk_user_id`, which **transfers on Redeem**) and **Session Provenance** (`ai_generated` vs `user_authored` — *how* the plan was made, not *who* made it). **Immutable origin**: preserved across **Duplicate** and **Redeem** and through any re-share chain, so even a heavily edited copy still credits its original creator — the same non-re-attribution as Provenance and curated lineage. Backfills to the owner for pre-existing rows; a missing display name falls back to a generic label. **The byline is provenance, not self-repetition**: it surfaces only when the Author is **not** the viewing owner (an adopted/shared copy). On a plan the viewer authored themselves it is suppressed — a "by <you>" on every My-Sessions row and the Session view carries no information. The raw Author id stays server-side; the read exposes a derived `authored_by_me` flag (owner == author) in its place, and the client hides the byline when it is true.
_Avoid_: Owner (that is the current holder), Creator (loosely), Operator (collides with Operator Level), Provenance (that is the AI-vs-human axis)

**Share**:
The act of a user publishing a **Share Link** to one of their own **standalone Sessions** so another user can take a copy. The **first act in the domain that crosses the user-ownership boundary**, and it does so **by copy, never by reference** (ADR-0057): the sharer hands out a Share Link and the recipient's **Redeem** deep-copies the plan into their own library — the sharer's Session and the recipient's copy are thereafter **independent**, honouring "mutating a plan never affects other users". Offered on standalone Sessions only. Distinct from **Adopt** (copies an immutable *Generated* artifact) and **Duplicate** (copies the user's *own* Session, for themselves). Not an **AI Hand-off**, which sends one Logged Session as text to an outside assistant, not to another user.
_Avoid_: Send, Publish (that is making a Skin the Active Skin), Invite, Collaborate, Gift

**Share Link**:
The **revocable, reusable** token a **Share** produces. Anyone holding it may **Redeem** it — each Redeem yielding **one fresh copy** — until the sharer **revokes** it; revocation stops *future* Redeems but **cannot un-share** copies already taken (they are independent, by the copy model). **No auto-expiry in v1.** The copy is taken from the source Session's state at **redeem time**, so edits the sharer makes before a given Redeem flow through to that copy.
_Avoid_: Invite link, Share code (it is a link), Token (bare), Deep link

**Redeem**:
The recipient's act of turning a **Share Link** into a **new standalone Session they own** — the cross-user cousin of **Duplicate**. Deep-copies the source's Exercise Prescriptions, Supersets, and per-set sets/reps/rest/tempo/Load faithfully, carries **Session Provenance** and curated lineage forward unchanged (ADR-0043 semantics) and the **Session Name** verbatim, and **preserves the Author** as the original creator; the copy carries **no Logged Sessions** and **no Favorite** (both are per-owner). The new owner may then rename, favourite, edit, log, and **re-share** their copy freely. A user with a **Sensitive Constraint** may still Redeem — receiving a plan marked *built for another user and not tailored to your constraints*, never auto-promoted into generation or a Current Protocol (ADR-0058). Distinct from **Adopt** (Generated artifact), **Duplicate** (own Session), and **Capture** (record→plan).
_Avoid_: Accept, Import, Claim, Adopt (that is the Generated-artifact copy), Duplicate (that is the own-Session copy)

**Export**:
The act of a user taking a **portable copy of their own data** off the platform — their owned **Protocols** and standalone **Sessions** (plans), their **Logged Sessions** and **Logged Sets** (records), body metrics, and the **Catalog** Exercises those reference — as a faithful **JSON** file and an analysis-friendly **CSV** (one row per **Logged Set**). A read-only, user-scoped act: it never includes the shared **Generated** cache or another user's data, and values are emitted in **canonical kilograms** regardless of the user's **Weight Unit**. Distinct from **Share**, which hands one plan to another user by copy — Export is whole-account portability, for the user themselves — and from an **AI Hand-off**, which is one Logged Session as text for an outside assistant.
_Avoid_: Download (bare), backup, dump, Share (that is the cross-user plan copy), AI Hand-off (that is one Logged Session for an assistant)

**AI Hand-off**:
A user-initiated, read-only **plain-text summary of one Logged Session** that the user previews and then sends from their own device — through the share sheet or clipboard — to a third-party AI assistant of their choice, to ask for a critique. It shows the plan and the record as two separate blocks when the session had a plan, never automatically includes a **Sensitive Constraint**, and is never stored (ADR-0132). Distinct from **Export** (whole-account portability) and **Share** (a plan copied to another user).
_Avoid_: Export, Share, Send to an AI (that is the button label, not the term), AI export, AI share

## Readiness

**Readiness**:
A qualitative, three-state signal — **Ready**, **Caution**, or **Extra Caution** — of how cautiously the user should train right now, shown on the Home screen. It is derived from the user's constraints (a Sensitive Constraint forces Extra Caution; a Preference / Limitation or a recently hard performance yields Caution) and is deliberately **not** a computed recovery percentage: the self-paced, calendar-free plan model (ADR-0001) gives no honest basis for a "time since last workout" recovery score.
_Avoid_: Readiness score, recovery %, 87% ready

## Strength & Records

**Performed Body Weight**:
The user's body mass at the moment a Logged Set was performed, captured onto the record so a bodyweight set's strength estimate is fixed by what actually happened and can never drift when the user's current weight later changes. Distinct from the Fitness Profile's mutable "now" weight and from a dated body-metric reading. Absent on sets logged before it was captured, or when no weight was on file at log time — which simply leaves that set outside strength records rather than guessing a mass.
_Avoid_: Bodyweight (bare — collides with the Load kind), current weight, mass

**Estimated 1RM**:
A single comparable strength figure derived from one Logged Set's resolved Load and integer reps — an *estimate* of the heaviest single repetition the user could perform, never a measured lift. It is the common yardstick for detecting a Personal Record and for the per-Exercise strength number on the Exercise Detail screen. Defined for **absolute** Loads and for **bodyweight** Loads once resolved against the set's Performed Body Weight (plus any added load); still undefined for percent-of-1RM and qualitative Loads and for very-high-rep sets, where the estimate is not trustworthy. For a bodyweight movement it serves only as the *within-Exercise* ordering yardstick — full body weight is an unreliable absolute across movements (a push-up lifts far less of it than a pull-up), so a bodyweight record is never surfaced as a kilogram headline comparable to a barbell lift.
_Avoid_: 1RM (bare, implies a measured lift), one-rep max (as if tested)

**Personal Record (PR)**:
The best performance a user has ever logged for an Exercise, measured as the highest Estimated 1RM achieved on it. Comparable across rep ranges — a heavier estimated max at five reps outranks a lighter true single — so a PR reflects genuine strength gain, not merely the heaviest bar ever touched. Detected purely from Logged Sets (the record), never from a plan; absolute-Load sets, and **bodyweight sets carrying a Performed Body Weight**, within a trustworthy rep range can set one. Surfaced on the Exercise Detail screen as the single strength figure — never split into a separate "personal best" load tile, which would collide with this term. A bodyweight movement's record is shown as the *set* that achieved it (its reps and any added load), not as a kilogram figure, since bodyweight is an unreliable absolute across movements.
_Avoid_: Best, max weight, record (bare), personal best (for the raw heaviest load)

**Top Set**:
The single best Estimated 1RM set within one Logged Session for a given Exercise — that session's strength high-water mark. It is the per-session scalar the Exercise Detail top-set trend plots over the last several sessions, so the trend reads as Personal-Record trajectory on one yardstick. Distinct from the Personal Record, which is the best Top Set across *all* sessions; undefined for a session with no absolute-Load or Performed-Body-Weight set in the trustworthy rep range.
_Avoid_: Best set (bare), heaviest set, top weight

**Progress Story**:
A plain, exact comparison of an Exercise's latest Logged Session with the most recent earlier one it can be exactly compared with: one quantity held equal, the other measured, using only Logged Sets (e.g. "2 more reps at 60 kg than last time"). It is a comparison of two performances, distinct from a Personal Record, which is a single all-time best on the Estimated-1RM yardstick; a Progress Story never uses an Estimated 1RM and never compares across Load kinds. When nothing is exactly comparable it says so rather than inventing a comparison. Computed at read time, never stored (ADR-0127).
_Avoid_: Progress (bare), trend, improvement score

**Muscle Group**:
A coarse, curated bucket — Legs, Chest, Back, Shoulders, Arms, or Core — that a catalog Exercise's free-form targeted muscles roll up into, used to show how a user's training is distributed across the body on the Analytics screen. The mapping is curated, not AI-derived; a targeted muscle with no known mapping falls into an explicit **Unclassified** bucket rather than being silently dropped. Coarser than an Exercise's own targeted-muscle list, and distinct from the training-type dimension. The coarse **roll-up tier** above the finer **Muscle** vocabulary — every Muscle nests under exactly one Muscle Group.
_Avoid_: Body part, region, coarse muscle (as the label — that is a **Muscle Group**, not a **Muscle**)

**Muscle**:
A curated, canonical **individual** muscle — Quadriceps, Latissimus Dorsi, Rectus Abdominis… — that a catalog Exercise's free-form targeted muscles resolve to, the finer tier **beneath** Muscle Group: each Muscle nests under exactly one of the six real Muscle Groups, so the group roll-up (Muscle Split, Muscle Balance, Full-Coverage achievement, and the Coverage read) keeps working unchanged on top. The vocabulary is a curated set of ~40 muscles with a curated free-form→Muscle map, read case- and whitespace-insensitively exactly as the Muscle Group roll-up is; a string that names no known muscle — unknown, AI-invented, or a **bare region term** that names a group rather than one muscle ("back", "deltoids") — falls into an explicit **Unclassified** bucket rather than being guessed at, the honesty twin of the group tier's Unclassified. A **read-time projection** of the existing free-form union, never a stored column and never an AI call per read (same species as Muscle Group and Movement Pattern). The per-muscle vocabulary the anatomical Muscle Atlas reads; distinct from the coarse six-bucket **Muscle Group** it rolls up into.
_Avoid_: Muscle group (that is the coarse roll-up tier), body part, region

**Muscle Group Coverage**:
Which of the six real Muscle Groups a stretch of the user's record has trained *at all* — a presence/absence fact per group, distinct from the proportional split (the Muscle Group distribution / balance). Read over a recent window on the Analytics screen and, all-time, by the Full Coverage Achievement; the two share one definition of "covered". The Unclassified bucket is never a coverage target — it is not a group anyone trains — though recent unmapped work is disclosed, never silently dropped. Descriptive only: coverage names what has and hasn't appeared, and never prescribes training a gap.
_Avoid_: Balance, distribution (those are the proportional split, not presence), quota, missed leg day

**Muscle Atlas**:
The **detailed anatomical body-map** presentation of Muscle Group Coverage on the Analytics screen (ADR-0073, extended by ADR-0079): a front/back figure whose **individual Muscles** (the ~40 of the **Muscle** vocabulary, each keyed to a canonical id) are heat-shaded by emphasis-weighted volume over the same fixed, range-independent window, where selecting a muscle reveals its parent group, its mapped set count, and the exercises behind it, with a **two-level text list** (the six groups, each expandable to its muscles) always visible beneath so the section is legible without the illustration. The **figure is chosen by the Fitness Profile's gender** — male / female / a **neutral** fallback for a null or unrecognized value — over one figure-agnostic muscle-id contract. A *presentation* of the Coverage read, not a new signal — so it inherits Coverage's rules exactly: descriptive only (an untrained muscle reads as a neutral faint outline, never a nudge), presence + volume never a ranking, Unclassified disclosed (a neutral footnote) but never a body region. Each real group keeps one distinct palette hue, so a muscle's color identifies its group consistently across the atlas, the Muscle Split, and the Muscle Balance; nothing rides on color, as every muscle and row carries a composed aria-label naming state and volume. Its per-group set count counts a set once per distinct group it trains (a presence/volume read), distinct from the even-split, sum-to-100 Muscle Split distribution. The **six-group roll-up is retained** as the text list's top level and each muscle's parent — the coarse tier survives beneath the finer map.
_Avoid_: Body map (as the stored/UI term), heatmap (bare), 3D body, anatomy chart

**Primary / Secondary Muscle**:
The emphasis split of an Exercise's targeted muscles: the Primary muscles are the prime movers a movement is chosen to train; the Secondary muscles assist. Their union is the Exercise's full targeted-muscle list — the durable set the Muscle Group roll-up reads — so the split is an *emphasis annotation* layered on top, not a replacement. Present only where the AI enrichment actually asserted it (or a curator did); an Exercise with no asserted split has no Primary/Secondary distinction and is shown as a flat muscle list rather than one with a fabricated primacy. Distinct from Muscle Group, which is the coarse six-bucket roll-up.
_Avoid_: Prime/assisting mover (as the stored term), main muscle

**Movement Pattern**:
A coarse, curated bucket describing *how a movement moves* — **Squat, Hinge, Push, Pull, Carry, Locomotion, or Core** — that a catalog Exercise rolls up into, with an explicit **General** bucket for a movement no pattern confidently fits. It reorganizes **Browse the Catalog** into a **field-guide taxonomy** (grouped, illustrated sections) rather than a flat name list, and gives each family one consistent line illustration so the library reads visually without a bespoke drawing per movement (ADR-0072). Like **Muscle Group** and **Catalog Completeness**, it is a **read-time projection** — classified from an Exercise's name (the strongest signal) with a conservative targeted-muscle fallback — never a stored column and never an AI call per read; a movement re-classifies for free as Enrichment fills its name or muscles. A pattern is asserted only when it accurately fits (else **General**), the same honesty as leaving an unmapped muscle **Unclassified**. Orthogonal to **Muscle Group**: pattern is the *movement shape* (a Bench Press and an Overhead Press are both **Push**), Muscle Group is the *body region* the muscles roll up to. A **discovery/presentation** axis only — it feeds no generation input, cache key, or progression, so it never reaches a plan the AI conditions on.
_Avoid_: Movement (bare — that is the Exercise concept; this is the *pattern* a movement follows), category, movement family (as the stored term), exercise type

## Endurance

**Distance**:
A **read-time projection** of the endurance axis: the total kilometres a stretch of the user's record covered, summed from the metres of every **`distance`-kind Quantity** on their Logged Sets and bucketed **by week** (the shared Monday week-start the Streak and Muscle-Group balance use). It is the endurance counterpart to Volume's kg tonnage — computed from the *record* at read time, never a stored ledger (ADR-0018/0049) — but, because a `distance` Quantity already carries exact metres, it converts **without partiality**: there is no coverage caveat as tonnage has. Surfaced on the Analytics screen as the **Weekly Distance** chart, shown only to a user whose history contains distance work. A set logged by time alone (a `duration` Quantity) carries no distance and simply does not appear; **combined across all distance work in v1**, with no per-activity split — a running / cycling / rowing breakdown would need an activity taxonomy the domain does not yet have (ADR-0049).
_Avoid_: Mileage (imperial; the app is metric-canonical), volume (that is kg tonnage), pace (a separate distance÷duration projection), cardio (the activity, not this figure)

## Analytics

**History Depth**:
The span from a user's **earliest Logged Session** to now — a **read-time** signal, never stored, that gates which Analytics **windows** (30D / 90D / 150D) the range selector offers. A longer window is offered only once History Depth reaches **past** the next-shorter one, so a window is never shown when its graph would merely repeat the shorter window's ("if the graphs are the same, there is no interest"): 90D needs depth past 30 days, 150D past 90 days, and 30D is the always-available floor (ADR-0049). Measured as the oldest-session age — the same record-derived species as Streak and XP — so a user with no history is offered only the 30D floor. The gate is enforced server-side: an out-of-depth requested window is **clamped** to the deepest available one rather than served a redundant graph (ADR-0056).
_Avoid_: History length, data range, retention, window depth, coverage (that is Muscle Group Coverage)

**Month view**:
History's only layout: it narrows the user's Logged Sessions to one month, read off each record's own `performed_on` date, and reaches other months with arrows. There is no newest-first List or view switch (ADR-0140). A **read-time filter** over the *record*, never stored. It combines with History's exercise and Training Type filters (AND) and shows the same History cards, newest first. It opens on the month of the newest *matching* Logged Session, never on "today". It is strictly descriptive, under the same guardrails as the **Training Heatmap**: no today highlight, no missed days, no chain, no intensity shading (ADR-0001/0054/0138). A month with nothing matching reads "No matching sessions in March 2026", never "missed". It exists only on History: a plan carries no date.
_Avoid_: Calendar / training calendar (there is no calendar binding, ADR-0001), schedule, month plan, missed days

**Trend Delta**:
A **read-time projection** of change: one Analytics window's **Volume** (or **Weekly Distance**) against the immediately preceding equal-length window, as a signed whole percent ("+18%", "−5%") shown as the small hero above the chart. Computed from the *record* at read time like every other projection, never stored. It is **withheld** — shown as nothing, not "0%" or a capped figure — whenever the prior window is not a **fair reference**: when it moved no volume/distance, or when the user's **History Depth** does not reach back to that window's start (a **truncated baseline**, e.g. a new account whose "previous 30D" mostly predates it). Honesty over drama: a comparison against a near-empty or partial past window is silently omitted rather than rendered as a meaningless four-digit percent. The same floor governs Volume and Weekly Distance alike (ADR-0011).
_Avoid_: Growth (implies a stored trajectory), momentum / streak (a separate calendar concept), "% since signup" (it is window-to-window, not all-time)

## Gamification

**XP**:
The honest experience currency of an account — a single accumulating figure derived **read-time** from the user's Logged Sessions and Logged Sets, never a stored, awarded, or write-hooked balance. Like a Personal Record, it is a pure projection of the *record*: a corrected, back-dated, or deleted log simply recomputes it, so it can never drift from what the user actually logged. It counts training-type-neutral units (Logged Sessions and attempted Logged Sets), deliberately **not** converted volume or Session Duration, so a yoga session and a barbell session earn comparably and no honesty caveat (load-conversion coverage, live-only duration) leaks in. It rewards work *performed*, not plan adherence, so an Incomplete Logged Session still earns XP for the sets attempted.
_Avoid_: Points (bare), score, balance, reward currency

**Operator Level**:
The account-wide progression tier a user's total XP maps into — a single unbounded number ("LVL 12") that climbs as lifetime logged work accumulates. Distinct from Fitness Level — Declared or Effective — in every dimension: an Operator Level is **one number for the whole account** and measures *investment* (how much you have logged), whereas a Fitness Level is a **per-training-type 1–10 score** measuring *ability*. The UI may shorten it to "LVL"; it is never a Fitness Level, a rank, or a skill.
_Avoid_: Level (bare), Fitness Level (Declared or Effective), rank, XP level

**Avatar**:
The workout character a user chooses to represent themselves, shown in the header and on Profile. Drawn from a **curated, fixed** catalog (never user-authored), each character loosely themed on a Training Type as flavour only, and pictured by an AI-generated portrait in the current **Avatar Universe**, which also gives it its name. The choice is a stored **Interface Preference**, so it never reaches generation or its cache key; no choice means the default **Novice**. Whether an Avatar can be chosen is a **read-time projection** of the **Operator Level** — never a stored unlock — and is checked only when the user selects it, so an Avatar already chosen stays if the level later falls (ADR-0136, ADR-0137). Identifies the *user*; contrast **Workout Signature**, which identifies a *Session*.
_Avoid_: Profile picture, photo, character (bare), skin (that is the app-wide **Skin**), badge, reward

**Avatar Universe**:
The cast every user's **Avatar** is drawn from: **The Realm** (fantasy, the default), **Orbit** (a deep-space station crew) or **Olympus** (the ancient games and myth). Each universe pictures and names the same Avatars, with the same unlock levels, as different characters — the Novice is the Cadet in Orbit and the Initiate in Olympus. Exactly one applies app-wide at a time; only an **admin** changes it, by publishing, as with the **Active Skin**. Switching it never changes which Avatar a user chose, only how that Avatar looks and is named (ADR-0137).
_Avoid_: Theme, world, avatar pack, skin (that is the app-wide **Skin**)

**Streak**:
The number of consecutive weeks in which the user logged at least one Session — a consistency signal shown on Profile. Deliberately **weekly, not daily**: the plan model is self-paced and calendar-free (ADR-0001), so there is no "today" to miss, and a daily streak would pressure training through the rest days the domain's safety posture (Sensitive Constraints, Readiness caution) treats as legitimate. Derived **read-time** from Logged Sessions' dates — the same distinct-date basis as Analytics' active days, bucketed by week — so it recomputes from the record and is never a stored counter. Any Logged Session keeps it alive regardless of Completion Outcome (work performed, not plan adherence).
_Avoid_: Daily streak, don't-break-the-chain, active days (that is the distinct-date count, not the consecutive-week run)

**Training Heatmap**:
A GitHub-style mosaic on Profile — one cell per **day** over a **rolling trailing ~53 weeks**, Monday-aligned columns (the shared week edge the Streak and Weekly Distance use) — shaded by the count of **attempted Logged Sets** logged that day. A **read-time projection** of the record (ADR-0018/0054), never stored: a corrected or deleted log simply recomputes it. Deliberately and strictly **descriptive** — it derives **no** daily run, **no** daily streak, and **no** daily Achievement; the weekly **Streak** stays the sole consecutiveness metric, so the calendar-free "no today" model (ADR-0001) is never reintroduced as a chain to defend. Shade buckets are **fixed** (coarse, tunable constants), never per-user relative, so a past day's cell never recolors when later logs land — a settled record is never re-rendered (ADR-0020). Empty days render **neutral** ("nothing logged"), never as a shamed "missed" cell; a user with under a year of history shows the full frame with neutral pre-history. A cell is *a day*, not an **active day** (that is Analytics' distinct-date scalar count, a different thing).
_Avoid_: Activity heatmap (activity is vague), Contribution graph, daily streak / don't-break-the-chain (the mechanic this deliberately omits), active days (that is the Analytics scalar count), calendar / training calendar (there is no calendar binding, ADR-0001), consistency grid

**Achievement**:
A named, curated training milestone a user unlocks when their logged history satisfies its predicate — e.g. a session-count threshold, a Streak length, covering all six Muscle Groups, or a first Personal Record. A milestone that names another term reads **that term's own definition**, never a private variant: the first-Personal-Record milestone qualifies a set exactly as a Personal Record does, so a **bodyweight** set carrying a Performed Body Weight unlocks it on the same basis it sets a record on Home, Analytics, and Exercise Detail. Evaluated **read-time** over the record like a Personal Record: "unlocked" iff the predicate currently holds, with an honest unlock date recovered as the earliest point in the replayed history where it first held — there is no achievement table and no unlock write hook. The catalog is **curated and fixed** (like the Muscle Group buckets), not AI-generated, and deliberately **type-neutral** so a yoga or mobility user is never faced with an all-locked strength wall. A locked Achievement shows its criteria and live progress. Because it is a pure predicate over current logs, an Achievement can **re-lock** if the logs behind it are deleted — the same non-monotonicity as Operator Level.
Presented as a **Stamp** in the **Training Passport**; not a separate concept (ADR-0126).
_Avoid_: Badge (as a separate concept — it is the visual of an Achievement), trophy, unlock record, reward

## Feedback

Two distinct concepts. Never collapse them into one "Feedback".

**Generation Feedback**:
A positive/negative verdict on an `ai_generated` Protocol or Session — "did the AI give me a good plan?" — with an optional free-text reason. Captured at the level being judged (Protocol or Session) and is the trigger for regeneration.
_Avoid_: Feedback (bare), rating

**Performance Feedback**:
The user's perceived effort/difficulty for a workout they actually did, recorded against a Logged Session or Logged Set. On a Logged Set it is captured as a typed **Effort** (an RPE or RIR value — ADR-0066). Part of the record; feeds future AI recommendations and the Progression gate. Not a judgment of the plan's quality.
_Avoid_: Feedback (bare), RPE/RIR (those name the Effort scales, not this whole concept)

**Regeneration**:
Replacing the non-kept Exercise Prescriptions of a single Session with fresh AI output, conditioned on the kept Prescriptions and the negative Generation Feedback reason. Operates only on a Session (never a whole Protocol), on the user's own copy, and is limited to once per Session in v1. Produces **flat** replacement Prescriptions — Regeneration is **not Superset-aware** in v1: the prompt never asks for grouping, the path does not validate it, and the regenerate splice appends replacements without re-namespacing group tags, so any Superset the model volunteers is stripped rather than persisted invalid or colliding with a kept group (ADR-0023).
_Avoid_: Regenerate protocol, retry, redo

## Appearance & Theming

**Theme**:
The rendered appearance of the app for one user at one moment — always the *composition* of the app-wide **Skin** and that user's own **Mode**, never a single stored choice. There is no "the theme": what a user sees is a global visual identity (the Active Skin) expressed at their chosen surface polarity (their Mode).
_Avoid_: Style, look, colour scheme (as the concept name)

**Skin**:
A named **visual identity** — the coordinated **colour, typography, and shape** the whole app draws with (ADR-0050). Skins come from a **fixed, curated catalog** (never user- or AI-authored). A Skin's **colour** is polarity-dependent, so each Skin defines **both a light and a dark variant** and composes with any Mode; its **typography** (typefaces) and **shape** (corner roundness) are Mode-invariant, defined once per Skin. Every text-bearing token of a well-formed Skin clears the **Contrast Floor** in both variants, including Accents and declared text-on-fill pairings. The Floor binds on *rendered* text, not only on palette values: a fade applied where a token is used cannot take it below the Floor (ADR-0083). Exactly one Skin is live app-wide at a time (the Active Skin); an ordinary user never chooses a Skin. Distinct from Mode, which is the light/dark polarity chosen *within* a Skin.
_Avoid_: Theme (bare), palette / colour scheme (a Skin is more than its colours; palette names only the colour group)

**Mode**:
A user's chosen surface polarity — **Light**, **Dark**, or **System** — applied on top of whichever Skin is active. Held per user and the **only** appearance choice an ordinary user makes (an **Avatar** is identity, not appearance); System defers to the device's own light/dark preference rather than a fixed polarity. Distinct from Skin, the palette family a Mode is expressed within.
_Avoid_: Theme, dark mode (as the concept name), colour scheme

**Active Skin**:
The single Skin currently published for the whole app — what every user's Mode renders within until it changes. Exactly one exists at any moment, defaulting to the original **PULSE** Skin. Only an **admin** changes it, and only by **publishing**: a Skin is previewed privately first, then deliberately made the Active Skin for everyone, restyling the app on each user's *next visit* rather than mid-action. The admin who publishes is the **admin** — never the "Operator", which would collide with Operator Level.
_Avoid_: Current theme, global theme, default skin (that is only the Active Skin's starting value)

**Text Ramp**:
The ordered three-rung set of text colours every Skin defines, descending in prominence: **primary** (headings and headline values), **secondary** (supporting copy), and **muted** (quiet metadata — the mono micro-labels, captions, and data labels that carry the app's structure). "Muted" is the quietest rung, never an illegible one: every rung must clear the **Contrast Floor**, both as a token and as rendered — fading a rung at its call site to quieten it further is how a legible rung becomes an illegible one (ADR-0083). Distinct from **Accents** (cyan, violet…), which are not part of the ramp but are also under the Contrast Floor.
_Avoid_: label colour (a rung is a Skin-wide role, not one component's colour), greyed-out text

**Accent**:
A semantic colour slot a Skin defines (cyan, blue, violet, magenta, amber, green), used for emphasis, links, overlines, chips, badges, alerts and fills. Distinct from the three-rung **Text Ramp** but subject to the same **Contrast Floor**. Dim variants are translucent fills; **on-accent** is the text colour specifically for the primary Accent fill, checked on that fill rather than neutral surfaces. Hue and saturation carry meaning while lightness adjusts to the Skin's surfaces.
_Avoid_: Highlight colour (as a replacement term)

**Contrast Floor**:
The accessibility invariant on **all text-bearing tokens** of a Skin: Text Ramp rungs and ordinary Accents reach at least **4.6:1** against every surface (base, surface, elevated), and every declared composite pairing (Accent on its own tint; on-accent button label on its fill) clears the same floor after sRGB alpha blending over each surface, in both Mode variants including System copies. This enforces **WCAG AA** normal-text contrast (4.5:1) with ADR-0070's safety margin; the smallest labels never qualify as large text. A hard requirement of a well-formed Skin, mechanized over the token source and a fail-closed pairing classification (ADR-0081, superseding ADR-0070). New text/fill conventions must extend the registry. Ancestor opacity is outside this token-only invariant and remains the browser harness's responsibility.
_Avoid_: contrast ratio (bare), a11y pass

**Interface Preference**:
A user's own per-account UI choice — read-time state that steers how the app **behaves or presents** for them, never what the AI generates — kept deliberately **separate from the Fitness Profile**. The Fitness Profile is what the AI conditions a generation on; an Interface Preference steers nothing about the plan and must never leak into generation or its cache key. Server-synced so the choice follows the user across devices (ADR-0047, ADR-0055). Its members are the user's **Mode** (the appearance facet — an **Appearance Preference**), whether to **Keep Screen Awake** during a Live Session, their **Weight Unit**, and their chosen **Avatar**.
_Avoid_: Settings, profile (that is the generation-input Fitness Profile)

**Appearance Preference**:
The **appearance** facet of a user's **Interface Preference** — specifically their **Mode**. Named separately because appearance is the facet ADR-0047 first carved out of the Fitness Profile; like any Interface Preference it steers nothing about the plan and never reaches generation or its cache key.
_Avoid_: Settings, profile (that is the generation-input Fitness Profile), theme

**Keep Screen Awake**:
A user's **Interface Preference** for whether the device screen is held on while a **Live Session** is underway — a best-effort, **client-only** screen wake lock, defaulting **on** (ADR-0055). Purely ephemeral UI behaviour (ADR-0012): it is never part of the record, never reaches generation, and does **not** change idle auto-end (ADR-0014), which still measures from last activity.
_Avoid_: No-sleep, wake lock (that is the browser API behind it, not the user's preference)

**Weight Unit**:
A user's **Interface Preference** — **kg** or **lb** — steering only how a **Load**'s and a **Performed Body Weight**'s kilogram value is *entered and displayed*, never what is stored or generated. Canonical storage stays kilograms; the pound rendering is a **read-time projection** over the numeric value, computed per *reader* (a **Redeem**ed or **Share**d Session shows the recipient's unit, not the author's) — so, like **Mode** and **Keep Screen Awake**, it never reaches generation or the cache key (ADR-0047/0055). Defaults to **kg**. Governs **weight only**: **Distance** is separately metric-canonical (ADR-0049) and is not affected.
_Avoid_: Units (bare), imperial/metric (that is a whole measurement system, and Distance is separately metric-canonical), lb/kg flag, measurement system
