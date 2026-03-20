import type { FlowAssertion } from "@zhi-ce/domain/src/flow";

export interface RepairSuggestionInput {
  failureType: string;
  locator: unknown;
  observedText?: string;
}

export type RepairSuggestionPatch =
  | {
      kind: "wait";
      timeoutMs: number;
    }
  | {
      kind: "assert";
      assertion: FlowAssertion;
    };

export interface RepairSuggestion {
  summary: string;
  patch: RepairSuggestionPatch;
}

export async function suggestRepair(
  input: RepairSuggestionInput,
): Promise<RepairSuggestion> {
  if (input.failureType === "assert" && input.observedText) {
    return {
      summary: `Review the failing assert step and use the visible text "${input.observedText}"`,
      patch: {
        kind: "assert",
        assertion: {
          type: "textVisible",
          value: input.observedText,
        },
      },
    };
  }

  return {
    summary: `Review the failing ${input.failureType} step`,
    patch: { kind: "wait", timeoutMs: 1000 },
  };
}
