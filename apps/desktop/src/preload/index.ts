import type { ExecutionResult } from "../main/execution/executionEngine";

export interface FlowReplayBridge {
  replayFromStep(flowId: string, stepId: string): Promise<ExecutionResult>;
}

export function createPreloadApi(flows: FlowReplayBridge) {
  return {
    flows: {
      replayFromStep(flowId: string, stepId: string) {
        return flows.replayFromStep(flowId, stepId);
      },
    },
  };
}
