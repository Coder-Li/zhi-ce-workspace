import type { FastifyPluginAsync } from "fastify";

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

export function buildFlowDraft(events: RecordingEvent[]): FlowDraft {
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

export const analyzeRecordingRoute: FastifyPluginAsync = async (server) => {
  server.post("/analyze-recording", async (request) => {
    const events = Array.isArray(request.body) ? (request.body as RecordingEvent[]) : [];
    return buildFlowDraft(events);
  });
};
