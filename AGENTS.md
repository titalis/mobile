# AGENTS.md

Instructions for AI coding agents working in this repo. For what the project
is, how to set it up, the auth flow, env vars and the design system, read
[README.md](README.md). Don't duplicate that information here.

This is an Expo/React Native app (Expo Router, TypeScript) for Titalis, a
collaborative grocery list. Its API is
[titalis/backend](https://github.com/titalis/backend).

## Expo has changed: don't trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely
renamed, moved, or removed. Before writing code that touches an Expo, EAS, or
React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt, an index of all
   Expo docs with corrections to common LLM misconceptions. Follow its links
   to the page you need; never answer from memory.

When in doubt, read the installed package's types in `node_modules/<pkg>/build/*.d.ts`.

## Commands

```bash
npx expo install <package>  # ALWAYS instead of npm install: picks SDK-compatible versions
npx tsc --noEmit            # typecheck: must pass before proposing a PR
npx expo lint               # lint: must pass before proposing a PR
npx expo-doctor             # after adding or upgrading dependencies
npx expo start              # dev server (JS changes hot-reload into the dev build)
npx expo run:android        # build + install the dev build (needed after native changes)
npx expo run:ios
```

There are no automated tests yet. The PR's manual test steps are how changes
are verified (see "How to test manually" below).

**Typed routes:** after adding a route, `router.push('/new-route')` fails to
typecheck until the route types regenerate. `npx expo start` regenerates them,
or run `npx expo export --platform android --output-dir <scratch dir>` once.

## Workflow: never commit or open a PR without approval

The reviewer reviews the **PR description**, not necessarily the code. The
description is the deliverable; treat it that way.

1. **Branch.** Never work on `main`. For a Linear issue, use its git branch
   name (e.g. `ruitzei/tita-12-cart-detail-screen`). Without one, use
   `feat/…`, `fix/…` or `chore/…`.
2. **Implement**, then run `npx tsc --noEmit` and `npx expo lint`. Fix
   failures. Run the app and walk through the manual test steps yourself
   when a device or emulator is available.
3. **Update docs** in the same branch (see "Docs" below), including
   [docs/navigation.md](docs/navigation.md) when routes change.
4. **Draft the PR description** by filling in
   [.github/pull_request_template.md](.github/pull_request_template.md), and
   **show it to the user in chat. Then stop.**
5. **Wait for approval.** Do not `git commit`, `git push`, or `gh pr create`
   until the user approves or explicitly tells you to. If they request
   changes, make them and show the updated description again.
6. **After approval:** commit, push the branch, and open the PR with
   `gh pr create --base main --body-file <file>` using the approved
   description. If there's a Linear issue, move it to In Review.

An explicit instruction like "commit this" or "open the PR" counts as
approval for that action only. Never merge PRs; the user does.

## Project conventions

- **Routes only in `src/app/`.** Route files are thin: they read params and
  wire navigation (`router.push`, `router.back`) into a screen component.
- **Screens in `src/screens/<name>/`**: `index.tsx` exports the screen; the
  folder holds its parts. Screens take callbacks (`onBack`, `onScan`) instead
  of importing the router, so they stay reusable.
- **Data in `src/api/`**: TanStack Query hooks, query keys (`cartKeys`,
  `productKeys`), and DTOs in `types.ts` that mirror the backend's
  repositories. Every call goes through `authedRequest` from `useAuth()`.
- **Design tokens from `@/theme`** (colors, type scale, spacing, radius,
  elevation, sizes) and text through `ThemedText`. No hardcoded colors or font
  sizes, except screens that are fixed-dark by design (the scanner) and keep
  their values in a local `colors.ts`.
- **Every data screen handles loading, error, empty and content.**
- **Accessibility:** buttons have `accessibilityRole` and a label; targets are
  at least 48 dp (`sizes.minTouchTarget`); motion respects `useReducedMotion()`.
  These labels are also what the manual test steps tap on.
- **Native changes** (a new native module, a config plugin, `app.json`
  permissions) need a new dev build. Say so in the PR.
- `android/` and `ios/` are generated (Continuous Native Generation). Never
  edit them; configure native behavior in `app.json` / `app.config.ts`.

## Design source

Screens must match the boards in the Claude Design artifact
https://claude.ai/artifact/XPvgdh1JxWewUrmPHk9q1L ("Grocery App Design
System"). Read boards with the Artifact tool's read action and `paths` such as
`project/Home.dc.html`; `project/canvas.json` maps files to board titles.
When the backend can't support something a board shows, build what it can,
and list the gap under **Design** in the PR.

## PR description rules

- Use `.github/pull_request_template.md`. `gh pr create --body` skips GitHub's
  automatic template, so read the file and fill it in yourself.
- Keep every heading. Write "N/A" or "None" with a short reason instead of
  deleting a section.
- **Verification is only real output.** Anything not run is marked
  "not run". Never guess results.
- **Where to look** names the riskiest parts concretely, so the reviewer can
  trust the PR without reading every line.
- Use repo-relative paths (`src/screens/scanner/index.tsx`), never `file:///`
  links.
- Reference the Linear issue (`Closes TITA-123`), or write "None".

### Routes and navigation graph

Required whenever a route is added, removed, renamed, or changes how it opens
(presentation, params, guard), or a new navigation edge is added between
screens. Otherwise write "No route changes".

- **Routes** table: every added, changed or removed route with its file,
  presentation, params and where it's opened from.
- **Navigation** graph: copy the graph from `docs/navigation.md` (after your
  update) and highlight what this PR changes with the classes defined there:
  `added` (green) for new routes and edges, `changed` (amber), `removed`
  (red, dashed). Use the link-style lines defined there for new edges. The
  reviewer should see the additions at a glance.

### Diagrams

Add Mermaid diagrams that explain how the change works: a `flowchart` for a
user flow or a screen's states, a `sequenceDiagram` for app ⇄ backend calls
or anything with timing (debounce, retries, auth renewal). Keep each diagram
focused on one idea, with labels a non-expert can read. Small UI-only changes
can skip this with "N/A: <reason>".

### How to test manually

Another agent must be able to follow these steps without asking anything.
Write them for the **Android CLI** (`android`, on the PATH) against an
emulator or a USB-connected phone running the dev build.

1. **Preconditions**, each one checkable: backend running
   (`curl $EXPO_PUBLIC_API_URL/health` returns 200), which device
   (`adb devices`), dev build installed, the signed-in state, and the data the
   steps need (e.g. "at least 2 carts; the first is empty").
2. **Numbered steps**, each with:
   - **Do:** the action in plain words.
   - **Run:** the exact commands. Target elements by selector, not
     coordinates:
     - `android input tap "desc=Scan a barcode"`
     - `android input text "7790290000752" "clz=EditText" --submit`
     - `android input key back`
     - `android input scroll …`
   - **Expect:** what must be on screen, checkable from the layout, such as
     `android layout --flat | grep -i "Added to"` printing a match, or a
     backend call like `curl … /carts/<id>` showing the new item.
3. Selectors match the accessibility labels and visible text in our
   components (`desc=` for `accessibilityLabel`, `text=` for visible text).
   Use `--wait=5000` after navigation or network calls. When nothing in the
   layout identifies an element, use `android screen capture --annotate` and
   `android screen resolve`.
4. Mark steps that can't be automated as **Manual only** with the reason,
   for example pointing the camera at a real barcode or picking a Google
   account. Give an automatable alternative when there is one ("Type the
   code" instead of the camera).
5. Cover the error and empty states the change adds, not just the happy path.
6. End with a cleanup step when the test changed data (e.g. remove the
   item it added).

## Docs

Update in the same PR when a change affects:

- **[docs/navigation.md](docs/navigation.md)**: any route or navigation edge.
- **[README.md](README.md)**: setup, env vars, scripts, project structure,
  native requirements (new permissions, "needs a new dev build"), or how
  auth works.

Internal refactors and bug fixes that don't change behavior don't need doc
changes. Either way, the PR's **Docs** section says what changed or why
nothing did.

## Commits

- Conventional style: `feat: …`, `fix: …`, `chore: …`, `docs: …`,
  `refactor: …`. Include the Linear ID when there is one, e.g.
  `feat: add cart detail screen (TITA-12)`.
- Never commit `.env`, `.claude/settings.local.json` or other secrets, nor
  generated folders (`android/`, `ios/`, `.expo/`, `dist/`).
