# Zhi Ce Workspace

Local-first MVP for turning manual browser testing into editable, replayable deterministic flows for non-coding functional testers.

## Workspace Scripts

- `pnpm verify`
  Runs the root workspace-script test, package tests, the `better-sqlite3` rebuild step required by the desktop package, and the current end-to-end repair smoke test.
- `pnpm app:desktop`
  Starts the development Electron desktop host so you can open the real shell and manually exercise the current recording/edit/replay loop.
- `pnpm dev:desktop`
  Starts the desktop package watch loop with `vitest --watch src` so renderer, runtime, recorder, replay, and repair tests rerun as you edit.
- `pnpm dev:gateway`
  Starts the AI gateway package watch loop with `vitest --watch src`.

## Operator Workflows

### Record a flow

1. Open the desktop shell and choose the target flow in the sidebar.
2. Use **Start Recording** from the top toolbar.
3. Perform the browser actions in the controlled Chromium session.
4. Stop recording and review the generated step timeline.

### Edit a step

1. Open the flow in the editor.
2. Read the step rows in the timeline to find the action that needs adjustment.
3. Update the step intent, locator, or assertion details in the editor surface.
4. Keep edits focused to one failing step at a time so replay results stay easy to reason about.

### Replay a step

1. Use **Replay Step** on the row you want to rerun.
2. The desktop replay engine restarts from the nearest prior `open` step so the page state is rebuilt deterministically.
3. Check the run panel after replay to confirm the step passed or to inspect the failure payload.

### Inspect a failed run

1. Open the latest run panel on the right side of the desktop shell.
2. Check the failed step name, failure message, and evidence link.
3. Review the repair suggestion shown under the failure card.
4. Apply the proposed repair and rerun from the failed step to confirm the patch resolves the issue.

## Current Boundaries

- Verification is the supported way to exercise the MVP slices end to end today.
- `pnpm app:desktop` starts a development Electron host, but it is not yet a packaged desktop installer/distribution flow.
- The package-level `dev` commands remain watch loops for the existing test suites.
- Desktop verification still requires the `better-sqlite3` rebuild step, which `pnpm verify` already includes.
