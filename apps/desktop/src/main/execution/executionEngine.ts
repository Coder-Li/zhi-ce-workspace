import type { Flow, FlowStep } from "@zhi-ce/domain/src/flow";

import { launchChromiumRuntime } from "../runtime/chromiumRuntime";
import type { RepairSuggestionPatch } from "../repair/repairService";

export interface ExecutionStepResult {
  stepId?: string;
  kind: FlowStep["kind"];
  status: "passed";
}

export interface ExecutionPassedResult {
  status: "passed";
  steps: ExecutionStepResult[];
}

export interface ExecutionFailedResult {
  status: "failed";
  steps: ExecutionStepResult[];
  failedStepId?: string;
  failedStepName?: string;
  failureType: string;
  failureMessage: string;
  locator?: FlowStep["locator"];
  evidence: {
    url?: string;
  };
}

export type ExecutionResult = ExecutionPassedResult | ExecutionFailedResult;

export async function executeFlow(
  flow: Pick<Flow, "steps">,
  options?: { fromStepId?: string; timeoutMs?: number },
): Promise<ExecutionResult> {
  const runtime = await launchChromiumRuntime();
  const replayPromise = runtime.replay(flow.steps, options);
  const timeoutMs = options?.timeoutMs ?? 3000;

  try {
    return await Promise.race([
      replayPromise,
      createReplayTimeout(timeoutMs),
    ]);
  } catch (error) {
    const replaySteps = getReplaySteps(flow.steps, options?.fromStepId);
    const failedStep = replaySteps[replaySteps.length - 1];
    const evidenceUrl = [...replaySteps]
      .reverse()
      .find((step) => step.kind === "open")?.url;

    return {
      status: "failed",
      steps: [],
      failedStepId: failedStep?.id,
      failedStepName: failedStep?.name ?? formatStepName(failedStep),
      failureType: failedStep?.kind ?? "unknown",
      failureMessage: error instanceof Error ? error.message : String(error),
      locator: failedStep?.locator,
      evidence: { url: evidenceUrl },
    };
  } finally {
    replayPromise.catch(() => {});
  }
}

export function applyRepairPatch(
  flow: Pick<Flow, "steps">,
  failedStepId: string,
  patch: RepairSuggestionPatch,
): Pick<Flow, "steps"> {
  const failedStepIndex = flow.steps.findIndex((step) => step.id === failedStepId);

  if (failedStepIndex === -1) {
    throw new Error(`Flow step not found: ${failedStepId}`);
  }

  if (patch.kind === "assert") {
    return {
      steps: flow.steps.map((step, index) =>
        index === failedStepIndex
          ? {
              ...step,
              assertion: patch.assertion,
            }
          : step,
      ),
    };
  }

  return {
    steps: [
      ...flow.steps.slice(0, failedStepIndex),
      {
        id: `${failedStepId}-repair-wait`,
        kind: "wait",
        name: "Repair Wait",
        value: String(patch.timeoutMs),
      },
      ...flow.steps.slice(failedStepIndex),
    ],
  };
}

function getReplaySteps(steps: FlowStep[], fromStepId?: string) {
  if (!fromStepId) {
    return steps;
  }

  const targetStepIndex = steps.findIndex((step) => step.id === fromStepId);

  if (targetStepIndex === -1) {
    throw new Error(`Flow step not found: ${fromStepId}`);
  }

  for (let index = targetStepIndex; index >= 0; index -= 1) {
    if (steps[index]?.kind === "open") {
      return steps.slice(index);
    }
  }

  return steps.slice(targetStepIndex);
}

function formatStepName(step: FlowStep | undefined) {
  if (!step) {
    return undefined;
  }

  return step.name ?? `${step.kind[0]?.toUpperCase() ?? ""}${step.kind.slice(1)} Step`;
}

function createReplayTimeout(timeoutMs: number): Promise<never> {
  return new Promise((_, reject) => {
    setTimeout(() => {
      reject(new Error(`Flow replay timed out after ${timeoutMs}ms`));
    }, timeoutMs);
  });
}
