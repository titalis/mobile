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
Another agent must be able to run these without asking anything.
Format: AGENTS.md → "How to test manually". Selectors, not coordinates.
-->

### Preconditions

- [ ] Backend running: `curl -s -o /dev/null -w "%{http_code}" $EXPO_PUBLIC_API_URL/health` prints `200`
- [ ] Device connected: `adb devices` lists it (e.g. `emulator-5554`)
- [ ] Dev build installed (rebuild with `npx expo run:android` if this PR has native changes) and `npx expo start` running
- [ ] Signed in
- [ ] Data:

### Steps

1. **<step name>**
   - **Do:**
   - **Run:**
     ```bash
     android input tap "desc=…" --wait=5000
     ```
   - **Expect:** `android layout --flat | grep -i "…"` prints a match

### Manual only

<!-- Steps an agent can't automate, why, and the automated alternative if any. "None". -->

None

### Cleanup

<!-- Undo data the test created. "None" if nothing to undo. -->

None

## Docs

<!--
What changed in README.md and docs/navigation.md, or
"No doc changes: <reason>".
-->

## Next steps

<!-- Follow-ups as a checklist. Consider creating Linear issues for them. -->

- [ ]
