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

export interface Flow {
  id: string;
  name: string;
  steps: unknown[];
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
