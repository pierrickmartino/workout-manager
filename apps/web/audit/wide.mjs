// Wide-viewport shell sweep (ADR-0088).
//
// `reflow.mjs` renders every journey at 320×568 and gates on document overflow. Nothing in
// this repo has ever looked *above* 416px, because until ADR-0088 there was nothing above
// 416px to look at: `--spacing-shell` was the only width the app had. This runner is its
// mirror — the same `audit/main.tsx` journeys against the same `audit/fixtures.ts` names, at
// 1440×900 — so the two sets of numbers describe one fixture set rather than two.
//
// What it gates on, which is the failure mode this change actually has:
//
//   1. **Document overflow**, the same measure as the narrow sweep. A 72rem frame in a 1440px
//      viewport should never widen the document; if it does, something is ignoring the cap.
//   2. **The frame honours its cap.** <main>'s content box must not exceed `--spacing-shell-wide`.
//   3. **An unconverted page's content column is still narrow.** A page that has not opted in
//      with `data-shell="wide"` must render its content inside `--spacing-shell`; one that has
//      is allowed the frame. A route that stretches by accident is exactly what the per-route
//      opt-in exists to prevent, and it is invisible to every other check in the repo.
//
// What it records without gating: any element whose right edge passes the viewport, matching
// `reflow.mjs`'s predicate so both reports mean the same thing.
//
// Chromium only, for the same container reason as the narrow sweep.
import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { execFileSync } from "node:child_process";
import { gzipSync } from "node:zlib";

const BASE = process.env.UI_AUDIT_BASE ?? "http://127.0.0.1:4173";
const OUTPUT = resolve(process.env.UI_AUDIT_OUTPUT ?? "../../docs/development/ui-wide-evidence");
// A common laptop/desktop viewport, comfortably past the 64rem (1024px) `lg:` threshold so the
// wide frame is the one under test rather than the breakpoint's own edge.
const VIEWPORT = { width: 1440, height: 900 };

// Both shell widths, in px at the default 16px root. Read from the stylesheet at runtime
// rather than hardcoded, so retuning a token cannot leave this runner asserting the old value.
const SHELL_TOKENS = { narrow: "--spacing-shell", wide: "--spacing-shell-wide" };

const SKINS = ["pulse", "aurora", "vercel", "alpine", "clay", "track"];
const MODES = ["light", "dark"];
const FIXTURES = ["short", "session-spaced", "session-unbroken", "exercise-spaced", "exercise-unbroken"];
const ALL_JOURNEYS = [
  "profile", "sessions", "history", "catalog", "creation",
  "logging", "live", "analytics", "correction", "creation-logged",
  // The first page converted to the wide content column (ADR-0088). It is the only journey
  // that opts in with `data-shell="wide"`, so it is the only one exercising the wide column
  // rather than just the wide frame — and the only one whose `columnOverNarrow` gate is
  // expected to be inapplicable rather than merely satisfied.
  "home",
  // History's Month view with a day selected (#761), the second page converted to the wide
  // column: the grid sticks beside the list. Like `home` it opts in, so its `columnOverNarrow`
  // gate is inapplicable. Since ADR-0140 `history` is Month view too, on its newest month,
  // the facet rail beside it; `history-filtered` is that rail with two facets picked.
  "history-month", "history-filtered",
  // My Sessions, the third page converted (ADR-0141): its facet rail beside the Session cards,
  // so `sessions` opts in too; `sessions-filtered` is that rail with a facet of each kind picked.
  "sessions-filtered",
  // The AI audit log (#771), converted to the wide column: its calls are a table from `lg:`.
  // It is in `MUST_OPT_IN` below, so a page that silently drops its opt-in fails the run.
  "ai-audit-log",
  // The themed confirmation (ADR-0098), which no other journey mounts because a dialog exists
  // only while it is open. Its `max-w-sm` box must not stretch with the wide frame.
  "confirm",
  // The Warm-up Suggestion preview and its Replace confirmation (ADR-0144), reachable only
  // through an AI round trip. Unconverted, so the preview must hold the 26rem column.
  "warm-up", "warm-up-replace",
  // Equipment Substitution (ADR-0143): the Missing equipment? sheet's steps, the open Substitute
  // picker and Restore original, each past a click or a round trip. Unconverted, so they must
  // hold the 26rem column.
  "substitution",
  // The action sheet (ADR-0113), a modal for the same reason. It is capped at the shell's 26rem,
  // so at 1440px it must stay a centred bottom sheet rather than a 72rem strip.
  "sheet",
  // The Session detail's header (ADR-0133). Unconverted, so its ⋯ must stay at the 26rem
  // column's corner, not drift to the wide frame's edge.
  "session-header",
  // The Exercise detail lens and the admin catalog (ADR-0095/0096/0097). Neither was ever in a
  // journey, so neither had been rendered at any width by this harness. Both stay unconverted —
  // no `data-shell="wide"` — so they also widen the evidence that the frame leaves an
  // unconverted page at 26rem. (Since #772 the catalog is `admin-catalog`, below; `admin` keeps
  // the other admin surfaces, still unconverted.)
  "exercise", "admin",
  // The ad-hoc log (ADR-0106). It was a renderable case that no journey swept, so its form was
  // unverified at every width while three sibling log forms were gated — and it is one of the
  // four that now compose the shared set-entry family, so it is the one whose field rows
  // changed shape (two half-width grid cells became wrapping rows that ask for their width).
  "adhoc",
  // Both launchpad compositions (ADR-0109), which no journey rendered in either harness. It stays
  // unconverted, so its card must hold 26rem inside the wide frame.
  "launchpad",
  // The Profile view's Fitness Level section (ADR-0112). The Profile view page is in no journey
  // at all — `profile` is the edit form — so this is the first thing on it either harness has
  // rendered. It stays unconverted, so its card must hold 26rem inside the wide frame. Since #749
  // it also mounts the Profile view's top section, the large Avatar beside its character name.
  "levels",
  // The Protocols index (#637): a new page, so no journey had rendered it. It stays unconverted,
  // so its grouped list must hold 26rem inside the wide frame. `protocols-live` is the same page
  // with Switch blocked by a Live Session (#638), and Delete on the row that owns it (#639).
  "protocols", "protocols-live",
  // The set-aside note a generated Protocol lands with (ADR-0125), whose label is an authored
  // name. It renders only on that landing, so no other journey shows it.
  "set-aside",
  // The "Based on <name>" line under an adopted Curated Protocol's title (#688), whose name is
  // authored content.
  "based-on",
  // The admin home as a dashboard (ADR-0142): catalog tiles over Publishing and Operations. It
  // opts in, and is in `MUST_OPT_IN` below, so it fails if it ever stops doing so.
  "admin-home",
  // The admin exercise catalog (#772), converted to the wide column: its rows become a table at
  // this width. It left the `admin` journey, which stays unconverted.
  "admin-catalog",
];
// Journeys whose page is converted to the wide column. For these the opt-in itself is gated: a
// converted page that lost `data-shell="wide"` would otherwise pass every check here by
// silently shrinking back to 26rem.
const MUST_OPT_IN = new Set(["home", "admin-home", "ai-audit-log", "admin-catalog"]);
// Journeys whose wide layout is a table (#771, #772): at this viewport one must actually be laid
// out, not merely present in markup behind a `hidden lg:block` (or a mount gate) that failed.
const MUST_SHOW_TABLE = new Set(["ai-audit-log", "admin-catalog"]);
// The nested admin sidebar entries (#770), which exist only for an admin inside `/admin`. Each
// admin journey is also rendered as an admin on a route of its area (`?admin=1&pathname=`, see
// `audit/boundaries.tsx`), and gated on what the sidebar then draws: all three admin areas
// nested and laid out inside the sidebar, and exactly one `aria-current="page"` in it — the
// area that owns the route, never the admin entry beside it. The paths are deep on purpose, so
// the most-specific-area rule is what is under test, not an exact match.
const ADMIN_SIDEBAR = {
  "admin-home": { pathname: "/admin", current: "Overview" },
  "admin-catalog": { pathname: "/admin/exercises/42", current: "Exercise catalog" },
  "ai-audit-log": { pathname: "/admin/ai-audit-log/7", current: "AI audit log" },
};
const ADMIN_AREA_COUNT = 3;
// A comma-separated subset, for iterating on one screen without paying for the full sweep.
// The gated run is the unfiltered one.
const JOURNEYS = process.env.UI_WIDE_JOURNEYS
  ? process.env.UI_WIDE_JOURNEYS.split(",").map(name => name.trim()).filter(Boolean)
  : ALL_JOURNEYS;

// The repo pins a Playwright whose Chromium build this container does not carry, so the
// bundled resolver fails. Prefer whatever Playwright resolves; fall back to the installed
// browser rather than downloading one. (Same shim as `reflow.mjs`.)
function executablePath() {
  const installed = "/opt/pw-browsers/chromium-1194/chrome-linux/chrome";
  try {
    if (existsSync(chromium.executablePath())) return undefined;
  } catch {
    /* resolver itself can throw when the pinned build is absent */
  }
  if (existsSync(installed)) return installed;
  return undefined;
}

// Runs in the page. `main`'s own content box is the frame; the element carrying
// `data-journey` is the page's root, and its content box is the column. The harness mounts
// the journey directly under <main>, so the column is <main>'s first element child.
function measure(tokens) {
  const descriptor = el =>
    `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ""}.${String(el.getAttribute("class") ?? "").split(/\s+/).slice(0, 5).join(".")}`;

  // The tokens are authored in `rem`, so reading the custom property gives "72rem" and
  // `parseFloat` would give 72 — a comparison every case passes or every case fails. Resolve
  // each one the way the browser does, by letting it lay a probe out at that width. The probe
  // is absolutely positioned and removed before anything else is measured, so it cannot
  // perturb the very widths this runner exists to record.
  const shell = (() => {
    const probe = document.createElement("div");
    probe.style.position = "absolute";
    probe.style.top = "0";
    probe.style.left = "0";
    probe.style.visibility = "hidden";
    document.body.appendChild(probe);
    const px = name => {
      probe.style.width = `var(${name})`;
      return parseFloat(getComputedStyle(probe).width);
    };
    const resolved = { narrow: px(tokens.narrow), wide: px(tokens.wide) };
    probe.remove();
    return resolved;
  })();

  const main = document.querySelector("main");
  // The **border** box, because that is the box `max-width` bounds: `box-sizing: border-box`
  // is set globally in `globals.css`. Measuring the content box instead would hand the gate
  // the element's own horizontal padding as slack — at 1440px `<main>`'s `px-6` is 48px of it,
  // enough to hide an uncapped 1184px frame under the 1152px token and make the check
  // unfalsifiable (#575 review).
  const box = el => (el ? el.getBoundingClientRect().width : null);

  // The content column is an explicit contract element — `data-shell-column`, stamped by the
  // shell in both the real layout and this harness — rather than "whatever div comes first".
  // A structural edit that drops it fails the run loudly instead of silently measuring <main>.
  const column = main?.querySelector("[data-shell-column]");

  const overflow = [];
  for (const el of document.querySelectorAll("main *, header *, nav *")) {
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) continue;
    if (getComputedStyle(el).visibility === "hidden") continue;
    if (rect.right > innerWidth + 1 || rect.left < -1) {
      overflow.push({
        element: descriptor(el),
        text: (el.textContent ?? "").slice(0, 80),
        left: rect.left,
        right: rect.right,
        width: rect.width,
      });
    }
  }

  return {
    viewport: { width: innerWidth, height: innerHeight },
    documentWidth: document.documentElement.scrollWidth,
    shell,
    frameWidth: box(main),
    columnWidth: box(column),
    // Whether this page opted into the wide column. A converted page is *allowed* the frame;
    // an unconverted one is not, and that asymmetry is the whole point of the per-route
    // opt-in, so the gate has to read the declaration rather than assume one answer.
    optedIn: Boolean(column?.querySelector("[data-shell=wide]")),
    // Whether a table is laid out in the column at this viewport (computed, not class strings).
    // An ARIA table counts too: the admin catalog's rows are `div`s so each can defer (#772).
    tableVisible: [...(column?.querySelectorAll('table, [role="table"]') ?? [])]
      .some(table => table.getBoundingClientRect().width > 0),
    // Whether the sidebar is the navigation in play — it must be, at this viewport, for the
    // measurement to mean what the ADR says it means. Computed display, not a class string:
    // `lg:flex` present in markup proves nothing about what the breakpoint resolved to.
    sidebarVisible: (() => {
      const nav = document.querySelector("[data-shell-nav='sidebar']");
      return Boolean(nav) && getComputedStyle(nav).display !== "none";
    })(),
    // What the sidebar draws inside the admin area (#770): the nested entries laid out within
    // the sidebar's own box (a long label must wrap, not spill into the page), and the labels of
    // every "you are here" marker it carries.
    sidebar: (() => {
      const nav = document.querySelector("[data-shell-nav='sidebar']");
      if (!nav) return null;
      const bounds = nav.getBoundingClientRect();
      const nested = [...nav.querySelectorAll("ul a")].filter(link => link.getBoundingClientRect().width > 0);
      return {
        nested: nested.length,
        nestedOutside: nested.filter(link => {
          const rect = link.getBoundingClientRect();
          return rect.left < bounds.left - 1 || rect.right > bounds.right + 1;
        }).length,
        current: [...nav.querySelectorAll('[aria-current="page"]')]
          .map(link => (link.textContent ?? "").trim()),
      };
    })(),
    overflow,
  };
}

async function capture(page, meta) {
  const query = new URLSearchParams({
    journey: meta.journey,
    skin: meta.skin,
    mode: meta.mode,
    fixture: meta.fixture,
    ...(meta.adminPathname ? { admin: "1", pathname: meta.adminPathname } : {}),
  });
  await page.goto(`${BASE}/?${query}`, { timeout: 20000 });
  // `data-journey` carries the query value, so a mount that threw never passes this.
  await page.waitForSelector(`main[data-journey="${meta.journey}"]`, { timeout: 20000 });
  await page.evaluate(() => document.fonts.ready);
  const measured = await page.evaluate(measure, SHELL_TOKENS);
  if (measured.columnWidth === null) {
    throw new Error("no [data-shell-column] inside <main> — the shell contract moved");
  }
  if (!measured.sidebarVisible) {
    throw new Error("no sidebar mounted at this viewport — the wide shell is not under test");
  }

  // 1px of slack throughout: sub-pixel layout rounding is not a defect.
  const slack = 1;
  return {
    ...meta,
    ...measured,
    documentOverflow: measured.documentWidth > measured.viewport.width,
    // The frame must not exceed the wide token…
    frameOverCap: measured.frameWidth !== null
      && measured.frameWidth > measured.shell.wide + slack,
    // …and a page that has *not* opted in must still render its content in the narrow one.
    columnOverNarrow: !measured.optedIn
      && measured.columnWidth > measured.shell.narrow + slack,
    // …and a converted page must actually have opted in.
    missingOptIn: MUST_OPT_IN.has(meta.journey) && !measured.optedIn,
    missingTable: MUST_SHOW_TABLE.has(meta.journey) && !measured.tableVisible,
    // …and inside the admin area, the sidebar nests every area and marks only the owning one.
    adminSidebarMismatch: Boolean(meta.adminPathname) && (
      measured.sidebar === null
      || measured.sidebar.nested !== ADMIN_AREA_COUNT
      || measured.sidebar.nestedOutside > 0
      || measured.sidebar.current.length !== 1
      || measured.sidebar.current[0] !== ADMIN_SIDEBAR[meta.journey].current
    ),
    elementOverflow: measured.overflow.length,
  };
}

const cases = JOURNEYS.flatMap(journey =>
  SKINS.flatMap(skin =>
    MODES.flatMap(mode =>
      FIXTURES.map(fixture => ({ journey, skin, mode, fixture })),
    ),
  ),
);
// The admin journeys again, as an admin on a route of their own area, across every skin and
// mode (the nested entries carry the skin's active styling) on the default fixture: the
// sidebar does not read the page's authored content, so the fixture axis adds nothing here.
const adminSidebarCases = JOURNEYS.filter(journey => Object.hasOwn(ADMIN_SIDEBAR, journey)).flatMap(journey =>
  SKINS.flatMap(skin =>
    MODES.map(mode => ({
      journey, skin, mode, fixture: FIXTURES[0], adminPathname: ADMIN_SIDEBAR[journey].pathname,
    })),
  ),
);

const browser = await chromium.launch({ executablePath: executablePath() });
const page = await browser.newPage({ viewport: VIEWPORT });
// Empty storage per case, as in `reflow.mjs`: a resumed Live Session would carry the first
// case's names into every later one.
await page.addInitScript(() => localStorage.clear());
const results = [];
const failures = [];
for (const meta of [...cases, ...adminSidebarCases]) {
  try {
    results.push(await capture(page, meta));
  } catch (error) {
    failures.push({ ...meta, error: error.message.split("\n")[0] });
  }
}
await browser.close();

const version = execFileSync("node", ["-e", "console.log(require('playwright/package.json').version)"], { encoding: "utf8" }).trim();
const chromeVersion = await (async () => {
  const probe = await chromium.launch({ executablePath: executablePath() });
  const value = probe.version();
  await probe.close();
  return value;
})();

const count = predicate => results.filter(predicate).length;
const summary = {
  adr: "0088",
  revision: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
  timestamp: new Date().toISOString(),
  node: process.version,
  platform: process.platform,
  engine: `chromium ${chromeVersion} (playwright ${version})`,
  engineBoundary: "Chromium only; WebKit is not installed in this container.",
  viewport: VIEWPORT,
  cases: results.length,
  failures: failures.length,
  documentOverflow: count(result => result.documentOverflow),
  frameOverCap: count(result => result.frameOverCap),
  columnOverNarrow: count(result => result.columnOverNarrow),
  missingOptIn: count(result => result.missingOptIn),
  missingTable: count(result => result.missingTable),
  adminSidebarCases: count(result => Boolean(result.adminPathname)),
  adminSidebarMismatch: count(result => result.adminSidebarMismatch),
  byJourney: Object.fromEntries(
    JOURNEYS.map(journey => {
      const mine = results.filter(result => result.journey === journey);
      return [journey, {
        cells: mine.length,
        maxDocumentWidth: Math.max(0, ...mine.map(cell => cell.documentWidth)),
        maxFrameWidth: Math.max(0, ...mine.map(cell => cell.frameWidth ?? 0)),
        maxColumnWidth: Math.max(0, ...mine.map(cell => cell.columnWidth ?? 0)),
        overflowing: mine.filter(cell => cell.documentOverflow).length,
        frameOverCap: mine.filter(cell => cell.frameOverCap).length,
        columnOverNarrow: mine.filter(cell => cell.columnOverNarrow).length,
        missingOptIn: mine.filter(cell => cell.missingOptIn).length,
        missingTable: mine.filter(cell => cell.missingTable).length,
        adminSidebarMismatch: mine.filter(cell => cell.adminSidebarMismatch).length,
        // Reported, never gated — the lesson `reflow.mjs` records about fixed containers.
        maxElementOverflow: Math.max(0, ...mine.map(cell => cell.elementOverflow)),
      }];
    }),
  ),
  failureDetail: failures,
};

await mkdir(OUTPUT, { recursive: true });
await writeFile(resolve(OUTPUT, "wide-summary.json"), `${JSON.stringify(summary, null, 2)}\n`);
await writeFile(resolve(OUTPUT, "wide-results.json.gz"), gzipSync(JSON.stringify(results)));

console.log(
  `${summary.documentOverflow} of ${results.length} cases overflow a ${VIEWPORT.width}px viewport; `
  + `${summary.frameOverCap} exceed the wide shell cap; ${summary.columnOverNarrow} stretch an unconverted column; `
  + `${summary.missingOptIn} converted pages lost their opt-in; ${summary.missingTable} miss their table; `
  + `${summary.adminSidebarMismatch} of ${summary.adminSidebarCases} admin-area cases mis-draw the nested sidebar`,
);
for (const [journey, entry] of Object.entries(summary.byJourney)) {
  console.log(
    `  ${journey}: doc=${entry.maxDocumentWidth} frame=${Math.round(entry.maxFrameWidth)} column=${Math.round(entry.maxColumnWidth)}`
    + ` | overflow=${entry.overflowing}/${entry.cells} overCap=${entry.frameOverCap} overNarrow=${entry.columnOverNarrow}`
    + ` | maxElementOverflow=${entry.maxElementOverflow}`,
  );
}
if (failures.length) {
  console.log(`\n${failures.length} capture failures:`);
  for (const failure of failures.slice(0, 10)) {
    console.log(`  ${failure.journey}/${failure.skin}/${failure.mode}/${failure.fixture}: ${failure.error}`);
  }
}

if (summary.documentOverflow > 0 || summary.frameOverCap > 0
  || summary.columnOverNarrow > 0 || summary.missingOptIn > 0
  || summary.missingTable > 0 || summary.adminSidebarMismatch > 0 || failures.length > 0) {
  process.exit(1);
}
