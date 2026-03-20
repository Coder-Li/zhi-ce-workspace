export type RecordingEventType = "open" | "input" | "click";

export interface RecordingEvent {
  type: RecordingEventType;
  url: string;
  screenshotPath: string;
  locatorCandidates: string[];
  value?: string;
}
