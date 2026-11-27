<!--
Fill in every section. Write "N/A" or "None" (with a short reason) for
sections that don't apply. Don't delete headings. Use repo-relative paths,
never local file:/// links. Only report verification results that were
actually run. Rules: AGENTS.md → "PR description rules".
-->

## Linear issue

Closes TITA-XXX

## Summary

<!-- 2–3 sentences: what changed for the user, and why. -->

## Where to look

<!--
The 1–3 riskiest parts of this change and what breaks if they're wrong.
A reviewer with five minutes should read only this.
-->

-

## Decisions

<!-- One block per non-obvious decision. -->

### 1. <decision>

- **Approach:**
- **Why:**
- **Trade-off:**
- **Future option:**

## Design

<!--
Boards this PR implements (titles from the design artifact, e.g.
"Scanner · added"), and every place the app differs from them, with the
reason (e.g. "the backend can't create products yet"). "N/A" if no UI change.
-->

| Board | Status |
|-------|--------|
|       |        |

**Differences from the design:**

-

## Routes

<!--
Every added, changed or removed route. "No route changes" if none.
Presentation: stack / modal / form sheet / full-screen modal, animation.
-->

| Route | File | Presentation | Params | Opened from | Change |
|-------|------|--------------|--------|-------------|--------|
|       |      |              |        |             |        |

## Navigation

<!--
Copy the graph from docs/navigation.md (after your update) and highlight
your changes with the `added` / `changed` / `removed` classes and
`linkStyle` lines described there. "No navigation changes" if none.
-->

```mermaid
flowchart TD
```

🟩 added · 🟧 changed · 🟥 removed

## How it works

<!--
Mermaid diagrams of the change: a flowchart for a user flow or screen
states, a sequenceDiagram for app ⇄ backend calls or timing (debounce,
retries). One idea per diagram, with a sentence explaining it.
"N/A: <reason>" for small changes.
-->

## Backend

<!--
Endpoints this change starts calling or calls differently, and what the
app relies on in each response. Missing backend features this works around,
with their Linear issues. "None" if no change.
-->

| Method | Path | Used for |
|--------|------|----------|
|        |      |          |

## Native changes

<!--
New native modules, config plugins, app.json changes, permissions (and
their prompt text). "None" if JS only.
-->

- **New dev build required:** No
-

## Breaking changes

<!-- Env vars, stored data (SecureStore / SQLite keys), deep links. "None" if none. -->

None

## Files changed

| File | Change |
|------|--------|
|      |        |

## Verification

<!--
Real commands and real output. Mark anything not run as "not run".
Never guess results.
-->

- [ ] `npx tsc --noEmit`:
- [ ] `npx expo lint`:
- [ ] `npx expo-doctor` (if dependencies changed):
- [ ] Manual test steps below, run on (device / emulator, Android version):

## How to test manually

<!--
Natural language only: no commands, selectors or coordinates. A human must be
able to follow it, and an agent must be able to translate it for Android or
iOS. Name each element by type plus its exact text or accessibility label in
quotes. Format: AGENTS.md → "How to test manually".
-->

### Preconditions

- [ ] The backend is running and reachable from the device
- [ ] Platform and device:
- [ ] New dev build needed: No
- [ ] Signed in, on Home
- [ ] Test data:

### Steps

1. **<step name>**
   - **Do:** Tap the button labelled "…".
   - **Expect:** Within a few seconds, the screen shows "…".

### Needs a real device

<!-- Steps that need the physical world (camera, sound, vibration), why, and the alternative if any. "None". -->

None

### Cleanup

<!-- Undo data the test created, in app terms. "None" if nothing to undo. -->

None

## Docs

<!--
What changed in README.md and docs/navigation.md, or
"No doc changes: <reason>".
-->

## Next steps

<!-- Follow-ups as a checklist. Consider creating Linear issues for them. -->

- [ ]
