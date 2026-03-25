# Electron Desktop Host Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add a runnable Electron desktop host for the existing desktop package so the current React shell, preload bridge, and controlled Chromium recording flow can be exercised from a real app window.

**Architecture:** Use `electron-vite` to build and run the Electron main process, preload script, and renderer from one package-local toolchain. Keep the existing React UI and main/preload bridge code as the product surface, and add only the minimum host-specific files plus script wiring needed to open a `BrowserWindow`, expose the existing flows bridge, and load the renderer page in dev and preview modes.

**Tech Stack:** Electron, electron-vite, Vite, React 19, TypeScript, Vitest

---

### Task 1: Add host-facing failing tests and script expectations

**Files:**
- Modify: `workspaceScripts.test.ts`
- Create: `apps/desktop/src/main/host/windowConfig.test.ts`
- Test: `pnpm test`
- Test: `pnpm --filter @zhi-ce/desktop exec vitest run src/main/host/windowConfig.test.ts`

**Step 1: Write the failing test**

Add a root script expectation for a new desktop host launcher, and add a focused unit test for a pure host helper that describes:
- the preload asset name/path that the Electron window should use
- how the app chooses a dev-server URL versus a built renderer HTML file

**Step 2: Run test to verify it fails**

Run: `pnpm test && pnpm --filter @zhi-ce/desktop exec vitest run src/main/host/windowConfig.test.ts`

Expected:
- root workspace script test fails because the new launcher script does not exist yet
- desktop host test fails because the host helper module does not exist yet

**Step 3: Write minimal implementation**

No production implementation in this task. Stop after the red tests are confirmed.

**Step 4: Commit**

Do not commit yet. Continue to Task 2.

### Task 2: Add the Electron host build/runtime skeleton

**Files:**
- Modify: `apps/desktop/package.json`
- Create: `apps/desktop/electron.vite.config.ts`
- Create: `apps/desktop/src/main/index.ts`
- Create: `apps/desktop/src/main/host/windowConfig.ts`
- Create: `apps/desktop/src/renderer/index.html`
- Create: `apps/desktop/src/renderer/main.tsx`
- Test: `pnpm --filter @zhi-ce/desktop exec vitest run src/main/host/windowConfig.test.ts`

**Step 1: Write the minimal implementation**

Add the minimum host scaffolding:
- `electron-vite`, `electron`, `vite`, and `@vitejs/plugin-react` dependencies/scripts in `apps/desktop/package.json`
- `electron.vite.config.ts` with explicit `main`, `preload`, and `renderer` config
- an Electron main entry that creates a single `BrowserWindow`, loads the Vite dev server in development, and loads the built renderer HTML in preview/build mode
- a pure helper in `windowConfig.ts` that owns those path/URL decisions
- a renderer HTML entry plus `main.tsx` that mounts the existing `App`

**Step 2: Run test to verify it passes**

Run: `pnpm --filter @zhi-ce/desktop exec vitest run src/main/host/windowConfig.test.ts`

Expected: PASS

**Step 3: Refactor**

Keep the host helper pure and small. Do not add packaging/build-publish features in this slice.

**Step 4: Commit**

Do not commit yet. Continue to Task 3.

### Task 3: Bridge Electron preload/main IPC into the existing desktop APIs

**Files:**
- Modify: `apps/desktop/src/preload/index.ts`
- Modify: `apps/desktop/src/main/ipc/flows.ts`
- Modify: `apps/desktop/src/renderer/App.tsx`
- Create: `apps/desktop/src/preload/electron.ts`
- Test: `pnpm --filter @zhi-ce/desktop test`

**Step 1: Write the failing test**

Extend or add tests so the Electron preload path exposes the same `flows.recordFlow` and `flows.replayFromStep` APIs to the renderer through `contextBridge`, and the renderer can bootstrap using the globally injected API rather than only test-time prop injection.

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @zhi-ce/desktop test`

Expected: FAIL in the new or expanded preload/bootstrap coverage because the Electron-specific bridge has not been attached yet.

**Step 3: Write minimal implementation**

Add an Electron preload entry that:
- imports `contextBridge` and `ipcRenderer`
- builds the same desktop API shape already used by the renderer
- invokes main-process handlers for `recordFlow` and `replayFromStep`

Keep `App.tsx` able to read the injected global API and preserve test injection via props.

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @zhi-ce/desktop test`

Expected: PASS

**Step 5: Commit**

Do not commit yet. Continue to Task 4.

### Task 4: Verify the host and document the runnable entrypoint

**Files:**
- Modify: `package.json`
- Modify: `workspaceScripts.test.ts`
- Modify: `README.md`
- Test: `pnpm test`
- Test: `pnpm --filter @zhi-ce/desktop exec electron-vite build`
- Test: `pnpm verify`

**Step 1: Write minimal implementation**

Add a root script that launches the Electron desktop host through the desktop package. Update README so the “Current Boundaries” section no longer claims there is no app launcher, and add a short operator note describing how to open the Electron shell for manual recording validation.

**Step 2: Run tests to verify they pass**

Run:
- `pnpm test`
- `pnpm --filter @zhi-ce/desktop exec electron-vite build`
- `pnpm verify`

Expected:
- root script expectations pass
- Electron main/preload/renderer build completes
- full repo verification stays green

**Step 3: Commit**

```bash
git add package.json workspaceScripts.test.ts README.md docs/plans/2026-03-25-electron-desktop-host.md apps/desktop/package.json apps/desktop/electron.vite.config.ts apps/desktop/src/main/index.ts apps/desktop/src/main/host/windowConfig.ts apps/desktop/src/main/host/windowConfig.test.ts apps/desktop/src/preload/index.ts apps/desktop/src/preload/electron.ts apps/desktop/src/renderer/index.html apps/desktop/src/renderer/main.tsx
git commit -m "feat: add electron desktop host"
```
