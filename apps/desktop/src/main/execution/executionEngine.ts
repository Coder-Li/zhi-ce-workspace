import type { Flow, FlowStep } from "@zhi-ce/domain/src/flow";

import { launchChromiumRuntime } from "../runtime/chromiumRuntime";

export interface ExecutionStepResult {
  stepId?: string;
  kind: FlowStep["kind"];
  status: "passed";
}

export interface ExecutionResult {
  status: "passed";
  steps: ExecutionStepResult[];
}

export async function executeFlow(
  flow: Pick<Flow, "steps">,
  options?: { fromStepId?: string },
): Promise<ExecutionResult> {
  const runtime = await launchChromiumRuntime();
  return runtime.replay(flow.steps, options);
}
