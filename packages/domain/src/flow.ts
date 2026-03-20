export const stepKinds = [
  "open",
  "click",
  "input",
  "select",
  "keypress",
  "wait",
  "assert",
] as const;

export function createEmptyFlow(name: string) {
  return {
    id: crypto.randomUUID(),
    name,
    steps: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}
