import type { FlowDraft, RecordingEvent } from "./recordingMapper";
import type {
  RepairSuggestion,
  RepairSuggestionInput,
} from "../repair/repairService";

export async function analyzeRecording(
  baseUrl: string,
  events: RecordingEvent[],
): Promise<FlowDraft> {
  const response = await fetch(new URL("/analyze-recording", baseUrl), {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify(events),
  });

  if (!response.ok) {
    throw new Error(`AI gateway analyze-recording failed with status ${response.status}`);
  }

  return (await response.json()) as FlowDraft;
}

export async function requestRepairSuggestion(
  baseUrl: string,
  input: RepairSuggestionInput,
): Promise<RepairSuggestion> {
  const response = await fetch(new URL("/api/repair-suggestion", baseUrl), {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(`AI gateway repair suggestion failed with status ${response.status}`);
  }

  return (await response.json()) as RepairSuggestion;
}
