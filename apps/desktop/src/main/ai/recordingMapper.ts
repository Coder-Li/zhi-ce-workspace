import type { FlowLocator, FlowStep } from "@zhi-ce/domain/src/flow";

import type { RecordingEvent } from "../recording/recordingTypes";

export interface FlowDraftStep {
  id: string;
  kind: FlowStep["kind"];
  name: string;
  url?: string;
  locator?: FlowLocator;
  value?: string;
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
    name: formatFlowName(events),
    steps: events.map((event, index) => mapEventToStep(event, index)),
  };
}

function mapEventToStep(event: RecordingEvent, index: number): FlowDraftStep {
  const locator = resolveLocator(event.locatorCandidates);
  const targetLabel = formatTargetLabel(locator, event.locatorCandidates);

  switch (event.type) {
    case "open":
      return {
        id: `step-${index + 1}`,
        kind: "open",
        name: `Open ${formatUrlLeaf(event.url)}`,
        url: event.url,
      };
    case "input":
      return {
        id: `step-${index + 1}`,
        kind: "input",
        name: `Fill ${targetLabel}`,
        locator,
        value: event.value,
      };
    case "click":
      return {
        id: `step-${index + 1}`,
        kind: "click",
        name: `Click ${targetLabel}`,
        locator,
      };
  }
}

function formatFlowName(events: RecordingEvent[]) {
  const openEvent = events.find((event) => event.type === "open");

  if (!openEvent?.url) {
    return "Recorded flow";
  }

  return `Recorded ${formatUrlLeaf(openEvent.url, { stripExtension: true })} flow`;
}

function formatUrlLeaf(url: string, options?: { stripExtension?: boolean }) {
  try {
    const parsed = new URL(url);
    const leaf = parsed.pathname.split("/").filter(Boolean).pop() ?? parsed.hostname;

    if (!leaf) {
      return "page";
    }

    return options?.stripExtension ? leaf.replace(/\.[^.]+$/, "") : leaf;
  } catch {
    return "page";
  }
}

function resolveLocator(locatorCandidates: string[]): FlowLocator | undefined {
  const selector = locatorCandidates.find((candidate) =>
    candidate.startsWith("#") || candidate.startsWith(".") || candidate.startsWith("[")
  );

  if (selector) {
    return { selector };
  }

  const buttonText = locatorCandidates.find((candidate) => candidate.startsWith("text="));

  if (buttonText) {
    return {
      role: "button",
      name: buttonText.slice("text=".length),
    };
  }

  return undefined;
}

function formatTargetLabel(locator: FlowLocator | undefined, locatorCandidates: string[]) {
  if (locator?.selector) {
    return locator.selector;
  }

  if (locator?.name) {
    return locator.name;
  }

  return locatorCandidates[0] ?? "target";
}
