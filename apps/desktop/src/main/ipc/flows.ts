import type { Flow } from "@zhi-ce/domain/src/flow";

import { mapRecordingToFlow } from "../ai/recordingMapper";
import type { ExecutionResult } from "../execution/executionEngine";
import { executeFlow } from "../execution/executionEngine";
import { launchChromiumRuntime } from "../runtime/chromiumRuntime";

export interface FlowStore {
  get(flowId: string): Flow | null | undefined | Promise<Flow | null | undefined>;
}

export interface FlowIpcDependencies {
  executeFlow?: typeof executeFlow;
  launchRuntime?: typeof launchChromiumRuntime;
  mapRecording?: typeof mapRecordingToFlow;
}

export function createFlowIpcHandlers(flowStore: FlowStore, dependencies: FlowIpcDependencies = {}) {
  const executeFlowFn = dependencies.executeFlow ?? executeFlow;
  const launchRuntime = dependencies.launchRuntime ?? launchChromiumRuntime;
  const mapRecording = dependencies.mapRecording ?? mapRecordingToFlow;

  return {
    async replayFromStep(flowId: string, stepId: string): Promise<ExecutionResult> {
      const flow = await flowStore.get(flowId);

      if (!flow) {
        throw new Error(`Flow not found: ${flowId}`);
      }

      return executeFlowFn(flow, { fromStepId: stepId });
    },

    async recordFlow(target: string): Promise<Flow> {
      const runtime = await launchRuntime({ headless: false });
      const draft = await mapRecording(await runtime.record(target));
      const now = new Date().toISOString();

      return {
        ...draft,
        createdAt: now,
        updatedAt: now,
      };
    },
  };
}
