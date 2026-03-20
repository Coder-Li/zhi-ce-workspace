export const stepKinds = [
  "open",
  "click",
  "input",
  "select",
  "keypress",
  "wait",
  "assert",
] as const;

export type StepKind = (typeof stepKinds)[number];

export interface FlowLocator {
  role?: string;
  name?: string;
  selector?: string;
}

export interface FlowAssertion {
  type: "textVisible";
  value: string;
}

export interface FlowStep {
  id?: string;
  kind: StepKind;
  name?: string;
  url?: string;
  locator?: FlowLocator;
  assertion?: FlowAssertion;
  value?: string;
}

export interface Flow {
  id: string;
  name: string;
  steps: FlowStep[];
  createdAt: string;
  updatedAt: string;
}

export function createEmptyFlow(name: string): Flow {
  return {
    id: crypto.randomUUID(),
    name,
    steps: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}
