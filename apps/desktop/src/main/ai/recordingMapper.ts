export interface RecordingEvent {
  type: string;
  label?: string;
  url?: string;
  value?: string;
}

export interface FlowDraftStep {
  id: string;
  kind: string;
  name: string;
}

export interface FlowDraft {
  id: string;
  name: string;
  steps: FlowDraftStep[];
}

export async function mapRecordingToFlow(
  events: RecordingEvent[],
): Promise<FlowDraft> {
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
