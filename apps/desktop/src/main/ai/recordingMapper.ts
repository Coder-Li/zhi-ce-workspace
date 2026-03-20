import {
  buildFlowDraft,
  type FlowDraft,
  type RecordingEvent,
} from "@zhi-ce/ai-gateway/src/routes/analyzeRecording";

export async function mapRecordingToFlow(
  events: RecordingEvent[],
): Promise<FlowDraft> {
  return buildFlowDraft(events);
}
