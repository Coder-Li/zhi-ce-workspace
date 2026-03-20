import type { FlowDraft, RecordingEvent } from "./recordingMapper";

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
