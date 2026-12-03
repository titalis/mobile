---
name: run-pr-test-steps
description: Run a pull request's "How to test manually" steps on an Android emulator or phone with the Android CLI, taking one screenshot per step, reporting each step as pass or fail, and posting the report with screenshot thumbnails as a comment on the PR. Use this whenever the user asks to test a PR, run the test steps, verify a change on the emulator or device, "follow the testing steps", or check that a feature works in the app, even if they don't mention Android, the CLI or screenshots by name. Also use it when the user hands over test data for a run (a code, a product, an account) and asks you to try a flow.
---

# Run PR test steps on Android

A PR's "How to test manually" section is written in plain language, so a person or an agent can follow it. Your job is to translate each step into Android CLI and `adb` actions, collect evidence and report honestly. The reviewer trusts the report instead of running the steps themselves, so a report that's wrong (or a step quietly changed to make it pass) does more harm than a failure.

## Before you start

1. **Make sure the user wants a run now.** The project's rule (AGENTS.md, "Running the manual test steps") is to ask whether to run before opening the PR, after, or not at all. A message like "test it by following the steps" is that answer. Don't start a run on your own initiative.
2. **Find the steps.** Use the PR description the user is asking about: a draft file you wrote, or `gh pr view <n> --json body -q .body`. Read Preconditions, Steps, Needs a real device and Cleanup.
3. **Check the preconditions.** Run `scripts/preflight.sh [backend-url]`:
   - It lists the connected devices. If several are connected, set `ANDROID_SERIAL` for the run.
   - It checks the dev server: a dev build needs Metro (`localhost:8081`), and a release build doesn't.
   - It checks whether the backend responds, when you pass its URL.
   - If a precondition can't be met (no device, backend down, missing test data), stop and say which one. Don't work around it.
4. **Write down the user's substitutions.** Users often swap in their own data: "use this code", "skip signing out", "use cart X". Apply exactly what they said, and note each substitution next to the step in the report.
5. **Pick a screenshot folder**, e.g. `<scratchpad>/<ticket>-test/`, and name files after the steps (`step1.png`, `step2a.png` for a step with a "Then").

## Running a step

For each numbered step, in order:

1. **Do** the action, translated as described in the next section.
2. **Wait** as the step says ("within a few seconds" means a short sleep, then check, and retry the check once or twice before calling it a failure).
3. **Capture** the evidence with `scripts/ui.sh shot <folder>/stepN.png`. It saves the screenshot and lists every element's text and accessibility label.
4. **Check the Expect:**
   - Compare the quoted text with the listing, character for character, including curly quotes and "…".
   - Read the screenshot too. Layout, colors, disabled states and overlapping elements only show up there.
5. **Do the step's "Then"** if it has one, with its own screenshot.
6. **Record** pass or fail, with what you actually saw.

**Stop on the first failure, or on a step that can't be done as written.** Report it, with the screenshot, and ask how to continue. Don't improvise a different path to make the step pass. Don't add steps the PR doesn't have: no extra exploring, no edge cases, and nothing that forces the device or backend into failure (airplane mode, stopping the backend).

When the app clearly behaves fine but the step's wording doesn't match the device (for example, a back press first hides the keyboard), finish the step, mark it as passed with a note, and suggest new wording for the PR.

## Translating actions

Element names in the steps are what the CLI selects on: the visible text, or the accessibility label (`content-desc` on Android). The skill's `ui.sh` shows both.

| Step says | Do |
|---|---|
| Tap the button labelled "X" | `android input tap "desc=/^X$/"`. If that matches nothing, try `android input tap "text=X"` |
| Tap the icon ("Label") | `android input tap "desc=/^Label$/"` |
| Type "abc" into the field labelled "X" | `android input text "abc" "desc=/^X$/"`. The value comes first, then the selector |
| Clear the field, then type | `scripts/clear-field.sh "desc=/^X$/"`, then `android input text`. Typing appends to what's there |
| … and submit | `android input text "abc" "<selector>" --submit` |
| Go back (Android: system back button) | `adb shell input keyevent 4`, **once**, then check the screen before pressing again (see below) |
| Open {cart A} / the result | Tap its card by the start of its label, e.g. `desc=/^Main cart: Roseti/`. List the elements first to find the label |
| Copy from the share sheet / system dialog | System UI isn't part of the app's listing: use `scripts/ui.sh --all` to read it |
| Swipe / drag a row (a quick move) | `adb shell input swipe x1 y x2 y <ms>`. Short and fast (e.g. 180 px in 60 ms) is a flick; slow (500 ms+) is a drag |
| Drag and **hold** (to see the screen mid-gesture) | `adb shell input motionevent DOWN x y`, a few `MOVE x y` with short sleeps, capture the screen, then `UP x y`. Convert dp to px first: `adb shell wm density` (480 dpi → 1 dp = 3 px) |
| Scroll the list | `adb shell input swipe 640 2200 640 1300 500` (vertical). Compare elements' `bounds` before and after to show the list moved |

Anchor regexes with `^…$` so "Add cart" doesn't also match "Add cart item". Add `--wait=3000` to a tap when the target appears after something loads.

### Things that go wrong on Android

- **Back hides the keyboard first.** When a field has focus, the first back press only closes the keyboard, and the next one leaves the screen. Pressing twice blindly can close the app.
  - Press once, then check with `ui.sh`.
  - `preflight.sh` and `adb shell dumpsys input_method | grep mInputShown` tell you whether the keyboard is open.
- **If you leave the app by mistake**, reopen it with `adb shell monkey -p <package> -c android.intent.category.LAUNCHER 1`. The package is `android.package` in `app.json`. Say in the report that it happened, then redo the step.
- **Never send `keyevent 82`** (menu). In a dev build it opens the developer menu over the app.
- **Snackbars and toasts disappear in a few seconds** (the app's hide after 3.5–4 s), and an add or delete first waits for the backend. Checking a few seconds later, or after reviewing the previous screenshot, misses them.
  - Do the action and the check in the same command: poll the layout right after the tap (e.g. every 0.2 s for 2–3 s) for the expected text, and capture the screen as soon as it shows.
  - When the next step acts on the snackbar ("Undo"), tap it in that same command too, before reading any screenshot.
  - If you miss it anyway, say so in the report and redo the step with fresh data. Don't mark it as failed when the app did what it should.
- **An accessibility label replaced by state:** React Native can expose a button's state (e.g. "busy") as its `content-desc` when the button has no explicit `accessibilityLabel`.
  - Tap it by its visible text instead.
  - Mention it in the report as an accessibility issue to fix.
- **A step expects a screen that never appears:**
  - In a dev build, look at Metro's log for a red-screen error before calling it a failure, and include that error in the report.
  - A stale backend (missing fields the app now needs) is a common cause. Name it if that's what you find.

## Report

Reply with a table, then the notes:

| Step | Result | What I saw |
|---|---|---|
| 1. {step name} | ✅ Pass | {the quoted text you found, briefly} |
| 2. {step name} | ✅ Pass, see note 1 | … |
| 3. {step name} | ❌ Fail | {expected vs. actual} |

Then:
- **Screenshots:** the folder's full path.
- **Substitutions:** each change the user asked for, and the step it applied to.
- **Notes:**
  - Wording that didn't match the device, with the suggested new wording.
  - Accessibility issues you hit, like a missing or wrong label.
  - Your own slips, e.g. "I pressed back once too often and closed the app, then redid the step".
- **Data the run changed:** e.g. "your account is now in cart Super", "one unused invite on Roseti". Do the PR's Cleanup only if the user asks.
- **Next:** suggest updating the PR's Verification line ("Manual test steps: N/N pass on emulator-5554, debug build, local backend"). Committing or editing the PR description still needs the user's go-ahead. The results comment below doesn't.

Show the screenshot for any failed step, and for steps where the look matters, by reading the PNG so it appears in the conversation.

## Post the results on the PR

Once the run is reported, post it as a new comment on the PR, so the reviewer sees the evidence where they review. The user asked for this as a standing step. If the PR isn't open yet (the steps were run before it), post right after it's opened.

1. Write the report to `<folder>/report.md`:
   - a `## Manual test run` heading
   - one line saying where it ran: device, build, backend, and the commit (`git rev-parse --short HEAD`)
   - the pass/fail table
   - the substitutions and notes
   - Leave out local paths: the reviewer can't open them.
2. Post it with the screenshots:

   ```bash
   scripts/post-screenshots.py --pr <number> --dir <folder> --report <folder>/report.md \
     --shot "step1.png|1. Open “Add a cart”" --shot "step2a.png|2. Join a cart" ...
   ```

   - One `--shot` per screenshot, in step order, with the step's number and name as its caption.
   - The script attaches the files with `gh pr comment --attach`.
   - It lays them out as a table of thumbnails, 4 per row at width 180, each linking to the full image. That's the format the user set in titalis/mobile#9.
   - It prints the comment's URL.
3. Give the user the URL.

Post a new comment for every run, and don't edit an old run's comment: each one records what was tested at that commit. Write each comment without attribution, as for commits.
