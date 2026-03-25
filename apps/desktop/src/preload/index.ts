import type { ExecutionResult } from "../main/execution/executionEngine";
import type { Flow } from "@zhi-ce/domain/src/flow";

export interface FlowReplayBridge {
  replayFromStep(flowId: string, stepId: string): Promise<ExecutionResult>;
  recordFlow(target: string): Promise<Flow>;
}

export interface DesktopApi {
  flows: FlowReplayBridge;
}

export function createPreloadApi(flows: FlowReplayBridge): DesktopApi {
  return {
    flows: {
      replayFromStep(flowId: string, stepId: string) {
        return flows.replayFromStep(flowId, stepId);
      },
      recordFlow(target: string) {
        return flows.recordFlow(target);
      },
    },
  };
}
