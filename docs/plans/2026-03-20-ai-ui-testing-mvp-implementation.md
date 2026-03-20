# AI UI Testing MVP Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Build a local-first desktop MVP that records browser interactions, converts them into editable structured flows, replays them deterministically, and surfaces step-level failure diagnostics for repair.

**Architecture:** Use a pnpm TypeScript workspace with an Electron desktop app, a Playwright-managed Chromium runtime, a lightweight Fastify AI gateway, and SQLite-backed local persistence. Keep AI out of runtime execution; the desktop owns recording, storage, editing, and replay, while the backend only analyzes recordings and suggests repairs.

**Tech Stack:** pnpm, TypeScript, Electron, React, Vite, Playwright, Fastify, better-sqlite3, Zod, Vitest, React Testing Library

---

Implementation notes:

- Use `@test-driven-development` for behavior changes after scaffolding.
- Use `@systematic-debugging` if recorder or replay behavior diverges from expectations.
- Use `@verification-before-completion` before claiming any milestone is done.
- Keep commits small and task-scoped.

### Task 1: Bootstrap the workspace and shared domain model

**Files:**
- Create: `package.json`
- Create: `pnpm-workspace.yaml`
- Create: `tsconfig.base.json`
- Create: `.gitignore`
- Create: `packages/domain/package.json`
- Create: `packages/domain/tsconfig.json`
- Create: `packages/domain/src/flow.ts`
- Create: `packages/domain/src/flow.test.ts`
- Create: `apps/desktop/package.json`
- Create: `apps/ai-gateway/package.json`

**Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { createEmptyFlow, stepKinds } from "./flow";

describe("flow domain", () => {
  it("creates a replayable empty flow", () => {
    const flow = createEmptyFlow("Login flow");
    expect(flow.name).toBe("Login flow");
    expect(flow.steps).toEqual([]);
    expect(stepKinds).toContain("click");
  });
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @zhi-ce/domain test src/flow.test.ts`
Expected: FAIL because the workspace package and `createEmptyFlow` do not exist yet.

**Step 3: Write minimal implementation**

```ts
export const stepKinds = ["open", "click", "input", "select", "keypress", "wait", "assert"] as const;

export function createEmptyFlow(name: string) {
  return {
    id: crypto.randomUUID(),
    name,
    steps: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}
```

Also add the root workspace manifests so `pnpm install` and package-level tests can run.

**Step 4: Run test to verify it passes**

Run: `pnpm install && pnpm --filter @zhi-ce/domain test src/flow.test.ts`
Expected: PASS with 1 passing test.

**Step 5: Commit**

```bash
git add package.json pnpm-workspace.yaml tsconfig.base.json .gitignore packages/domain apps/desktop/package.json apps/ai-gateway/package.json
git commit -m "chore: bootstrap workspace and shared domain model"
```

### Task 2: Add local persistence for flows, runs, and artifacts

**Files:**
- Create: `apps/desktop/src/main/storage/db.ts`
- Create: `apps/desktop/src/main/storage/schema.ts`
- Create: `apps/desktop/src/main/storage/flowRepository.ts`
- Create: `apps/desktop/src/main/storage/flowRepository.test.ts`
- Create: `apps/desktop/src/main/storage/runRepository.ts`
- Create: `apps/desktop/src/main/storage/runRepository.test.ts`
- Modify: `apps/desktop/package.json`
- Modify: `packages/domain/src/flow.ts`

**Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { createFlowRepository } from "./flowRepository";
import { createEmptyFlow } from "@zhi-ce/domain/src/flow";

describe("flowRepository", () => {
  it("persists and reloads a flow", () => {
    const repo = createFlowRepository(":memory:");
    const flow = createEmptyFlow("Smoke flow");
    repo.save(flow);
    expect(repo.get(flow.id)?.name).toBe("Smoke flow");
  });
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @zhi-ce/desktop test src/main/storage/flowRepository.test.ts`
Expected: FAIL because the storage layer does not exist.

**Step 3: Write minimal implementation**

```ts
export function createFlowRepository(filename: string) {
  const db = new Database(filename);
  db.exec("create table if not exists flows (id text primary key, payload text not null)");

  return {
    save(flow: unknown) {
      db.prepare("insert or replace into flows (id, payload) values (?, ?)").run((flow as any).id, JSON.stringify(flow));
    },
    get(id: string) {
      const row = db.prepare("select payload from flows where id = ?").get(id) as { payload: string } | undefined;
      return row ? JSON.parse(row.payload) : null;
    },
  };
}
```

Add matching repositories for runs and artifact metadata.

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @zhi-ce/desktop test src/main/storage/flowRepository.test.ts src/main/storage/runRepository.test.ts`
Expected: PASS with repository tests green.

**Step 5: Commit**

```bash
git add apps/desktop/src/main/storage apps/desktop/package.json packages/domain/src/flow.ts
git commit -m "feat: add local persistence for flows and runs"
```

### Task 3: Stand up the thin AI gateway and recording analysis contract

**Files:**
- Create: `apps/ai-gateway/src/server.ts`
- Create: `apps/ai-gateway/src/routes/analyzeRecording.ts`
- Create: `apps/ai-gateway/src/routes/analyzeRecording.test.ts`
- Create: `apps/desktop/src/main/ai/aiClient.ts`
- Create: `apps/desktop/src/main/ai/recordingMapper.ts`
- Create: `apps/desktop/src/main/ai/recordingMapper.test.ts`
- Modify: `apps/ai-gateway/package.json`
- Modify: `apps/desktop/package.json`

**Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { mapRecordingToFlow } from "./recordingMapper";

describe("recordingMapper", () => {
  it("turns raw events into a structured flow draft", async () => {
    const flow = await mapRecordingToFlow([
      { type: "open", url: "https://example.test/login" },
      { type: "input", label: "Username", value: "lee" },
    ]);

    expect(flow.steps).toHaveLength(2);
    expect(flow.steps[0].kind).toBe("open");
  });
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @zhi-ce/desktop test src/main/ai/recordingMapper.test.ts`
Expected: FAIL because the gateway contract and mapper do not exist.

**Step 3: Write minimal implementation**

```ts
export async function mapRecordingToFlow(events: Array<any>) {
  return {
    id: crypto.randomUUID(),
    name: "Imported flow",
    steps: events.map((event, index) => ({
      id: `step-${index + 1}`,
      kind: event.type,
      name: event.label ?? event.url ?? event.type,
    })),
  };
}
```

Create a Fastify route at `POST /analyze-recording` that returns this same contract first, then hide the AI model behind that route later.

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @zhi-ce/desktop test src/main/ai/recordingMapper.test.ts && pnpm --filter @zhi-ce/ai-gateway test src/routes/analyzeRecording.test.ts`
Expected: PASS with both desktop mapper and gateway route tests green.

**Step 5: Commit**

```bash
git add apps/ai-gateway apps/desktop/src/main/ai apps/desktop/package.json apps/ai-gateway/package.json
git commit -m "feat: add ai analysis contract and gateway stub"
```

### Task 4: Add the controlled Chromium runtime and raw recording capture

**Files:**
- Create: `apps/desktop/src/main/runtime/chromiumRuntime.ts`
- Create: `apps/desktop/src/main/runtime/chromiumRuntime.test.ts`
- Create: `apps/desktop/src/main/recording/recorder.ts`
- Create: `apps/desktop/src/main/recording/recorder.test.ts`
- Create: `apps/desktop/src/main/recording/recordingTypes.ts`
- Create: `apps/desktop/test-fixtures/login.html`
- Modify: `apps/desktop/package.json`

**Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { launchChromiumRuntime } from "../runtime/chromiumRuntime";

describe("recorder", () => {
  it("captures open, input, and click events from the controlled browser", async () => {
    const runtime = await launchChromiumRuntime();
    const recording = await runtime.record("apps/desktop/test-fixtures/login.html");
    expect(recording.map((event) => event.type)).toEqual(["open", "input", "input", "click"]);
  });
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @zhi-ce/desktop test src/main/recording/recorder.test.ts`
Expected: FAIL because the runtime and recorder do not exist.

**Step 3: Write minimal implementation**

```ts
export async function launchChromiumRuntime() {
  const browser = await chromium.launch({ headless: false });

  return {
    async record(target: string) {
      const page = await browser.newPage();
      await page.goto(`file://${target}`);
      return [{ type: "open" }] as const;
    },
  };
}
```

Then extend recording to capture locator candidates, text input, screenshots, and URL context.

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @zhi-ce/desktop test src/main/runtime/chromiumRuntime.test.ts src/main/recording/recorder.test.ts`
Expected: PASS with Chromium fixture tests green.

**Step 5: Commit**

```bash
git add apps/desktop/src/main/runtime apps/desktop/src/main/recording apps/desktop/test-fixtures apps/desktop/package.json
git commit -m "feat: add controlled chromium runtime and recorder"
```

### Task 5: Implement deterministic replay and step-level rerun

**Files:**
- Create: `apps/desktop/src/main/execution/executionEngine.ts`
- Create: `apps/desktop/src/main/execution/executionEngine.test.ts`
- Create: `apps/desktop/src/main/ipc/flows.ts`
- Create: `apps/desktop/src/preload/index.ts`
- Modify: `packages/domain/src/flow.ts`
- Modify: `apps/desktop/src/main/runtime/chromiumRuntime.ts`

**Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";
import { executeFlow } from "./executionEngine";

describe("executionEngine", () => {
  it("replays click and assert steps deterministically", async () => {
    const result = await executeFlow({
      steps: [
        { kind: "open", url: "file:///tmp/login.html" },
        { kind: "click", locator: { role: "button", name: "Submit" } },
        { kind: "assert", assertion: { type: "textVisible", value: "Welcome" } },
      ],
    });

    expect(result.status).toBe("passed");
  });
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @zhi-ce/desktop test src/main/execution/executionEngine.test.ts`
Expected: FAIL because replay does not exist yet.

**Step 3: Write minimal implementation**

```ts
export async function executeFlow(flow: { steps: Array<any> }) {
  for (const step of flow.steps) {
    if (step.kind === "open") {
      continue;
    }
  }

  return { status: "passed", steps: [] };
}
```

Then replace the stub with real Playwright-backed execution and add `replayFromStep(flowId, stepId)` to the IPC surface.

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @zhi-ce/desktop test src/main/execution/executionEngine.test.ts`
Expected: PASS with replay tests green.

**Step 5: Commit**

```bash
git add apps/desktop/src/main/execution apps/desktop/src/main/ipc apps/desktop/src/preload/index.ts packages/domain/src/flow.ts apps/desktop/src/main/runtime/chromiumRuntime.ts
git commit -m "feat: add deterministic flow replay and step rerun"
```

### Task 6: Build the desktop shell and step-flow editor UI

**Files:**
- Create: `apps/desktop/src/renderer/App.tsx`
- Create: `apps/desktop/src/renderer/features/flows/FlowSidebar.tsx`
- Create: `apps/desktop/src/renderer/features/flows/FlowEditor.tsx`
- Create: `apps/desktop/src/renderer/features/recording/RecordingToolbar.tsx`
- Create: `apps/desktop/src/renderer/features/runs/RunPanel.tsx`
- Create: `apps/desktop/src/renderer/features/flows/FlowEditor.test.tsx`
- Create: `apps/desktop/src/renderer/features/runs/RunPanel.test.tsx`
- Modify: `apps/desktop/package.json`

**Step 1: Write the failing test**

```tsx
import { render, screen } from "@testing-library/react";
import { FlowEditor } from "./FlowEditor";

it("renders readable step rows and exposes replay actions", () => {
  render(
    <FlowEditor
      flow={{ steps: [{ id: "1", kind: "click", name: "Click Login" }] }}
      onReplayStep={() => {}}
    />
  );

  expect(screen.getByText("Click Login")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Replay Step" })).toBeInTheDocument();
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @zhi-ce/desktop test src/renderer/features/flows/FlowEditor.test.tsx`
Expected: FAIL because the renderer shell does not exist.

**Step 3: Write minimal implementation**

```tsx
export function FlowEditor({ flow, onReplayStep }: { flow: { steps: Array<{ id: string; name: string }> }; onReplayStep: (id: string) => void; }) {
  return (
    <div>
      {flow.steps.map((step) => (
        <div key={step.id}>
          <span>{step.name}</span>
          <button onClick={() => onReplayStep(step.id)}>Replay Step</button>
        </div>
      ))}
    </div>
  );
}
```

Then add the sidebar, toolbar, details panel, and run panel so the UI matches the approved desktop workflow.

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @zhi-ce/desktop test src/renderer/features/flows/FlowEditor.test.tsx src/renderer/features/runs/RunPanel.test.tsx`
Expected: PASS with renderer tests green.

**Step 5: Commit**

```bash
git add apps/desktop/src/renderer apps/desktop/package.json
git commit -m "feat: add desktop shell and step flow editor"
```

### Task 7: Wire the end-to-end happy path and repair flow

**Files:**
- Create: `apps/desktop/e2e/record-edit-replay.spec.ts`
- Create: `apps/desktop/src/main/repair/repairService.ts`
- Create: `apps/desktop/src/main/repair/repairService.test.ts`
- Modify: `apps/desktop/src/main/ai/aiClient.ts`
- Modify: `apps/desktop/src/renderer/features/runs/RunPanel.tsx`
- Modify: `apps/desktop/src/main/execution/executionEngine.ts`

**Step 1: Write the failing test**

```ts
import { test, expect } from "@playwright/test";

test("record, edit, replay, fail, and repair", async ({ page }) => {
  await page.goto("http://localhost:5173");
  await page.getByRole("button", { name: "Start Recording" }).click();
  await expect(page.getByText("Replay Step")).toBeVisible();
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm --filter @zhi-ce/desktop test:e2e apps/desktop/e2e/record-edit-replay.spec.ts`
Expected: FAIL because the end-to-end wiring and repair surface are incomplete.

**Step 3: Write minimal implementation**

```ts
export async function suggestRepair(input: { failureType: string; locator: unknown }) {
  return {
    summary: `Review the failing ${input.failureType} step`,
    patch: { kind: "wait", timeoutMs: 1000 },
  };
}
```

Wire the desktop so a failed step shows evidence, offers a repair suggestion, and reruns from that step after the user confirms the edit.

**Step 4: Run test to verify it passes**

Run: `pnpm --filter @zhi-ce/desktop test:e2e apps/desktop/e2e/record-edit-replay.spec.ts && pnpm --filter @zhi-ce/desktop test src/main/repair/repairService.test.ts`
Expected: PASS with the happy-path smoke and repair test green.

**Step 5: Commit**

```bash
git add apps/desktop/e2e apps/desktop/src/main/repair apps/desktop/src/main/ai/aiClient.ts apps/desktop/src/renderer/features/runs/RunPanel.tsx apps/desktop/src/main/execution/executionEngine.ts
git commit -m "feat: wire end-to-end recording replay and repair flow"
```

### Task 8: Verify the MVP milestone set and document operator workflows

**Files:**
- Create: `README.md`
- Modify: `docs/plans/2026-03-20-ai-ui-testing-mvp-design.md`
- Modify: `apps/desktop/package.json`
- Modify: `apps/ai-gateway/package.json`

**Step 1: Write the failing test**

```ts
import { describe, expect, it } from "vitest";

describe("workspace scripts", () => {
  it("exposes verify, desktop, and gateway scripts", () => {
    const pkg = require("../../package.json");
    expect(pkg.scripts.verify).toBeDefined();
    expect(pkg.scripts["dev:desktop"]).toBeDefined();
    expect(pkg.scripts["dev:gateway"]).toBeDefined();
  });
});
```

**Step 2: Run test to verify it fails**

Run: `pnpm test workspaceScripts`
Expected: FAIL because the final verification scripts and operator docs are incomplete.

**Step 3: Write minimal implementation**

```json
{
  "scripts": {
    "verify": "pnpm -r test",
    "dev:desktop": "pnpm --filter @zhi-ce/desktop dev",
    "dev:gateway": "pnpm --filter @zhi-ce/ai-gateway dev"
  }
}
```

Document how to record a flow, edit a step, replay a step, and inspect a failed run.

**Step 4: Run test to verify it passes**

Run: `pnpm verify`
Expected: PASS with unit tests, renderer tests, and the smoke path green.

**Step 5: Commit**

```bash
git add README.md docs/plans/2026-03-20-ai-ui-testing-mvp-design.md package.json apps/desktop/package.json apps/ai-gateway/package.json
git commit -m "docs: add operator workflow notes and verification scripts"
```
