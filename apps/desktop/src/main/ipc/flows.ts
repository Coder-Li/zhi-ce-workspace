import type { Flow } from "@zhi-ce/domain/src/flow";

import type { ExecutionResult } from "../execution/executionEngine";
import { executeFlow } from "../execution/executionEngine";

export interface FlowStore {
  get(flowId: string): Flow | null | undefined | Promise<Flow | null | undefined>;
}

export function createFlowIpcHandlers(flowStore: FlowStore) {
  return {
    async replayFromStep(flowId: string, stepId: string): Promise<ExecutionResult> {
      const flow = await flowStore.get(flowId);

      if (!flow) {
        throw new Error(`Flow not found: ${flowId}`);
      }

      return executeFlow(flow, { fromStepId: stepId });
    },
  };
}
