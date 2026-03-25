import { chromium } from "playwright-core";

import type { FlowAssertion, FlowLocator, FlowStep } from "@zhi-ce/domain/src/flow";
import type { RecordingEvent } from "../recording/recordingTypes";

import {
  recordFixtureFlow,
  resolveChromiumExecutablePath,
} from "../recording/recorder";

export interface ReplayStepResult {
  stepId?: string;
  kind: FlowStep["kind"];
  status: "passed";
}

export interface ReplayResult {
  status: "passed";
  steps: ReplayStepResult[];
}

export interface ChromiumRuntime {
  record(target: string): Promise<RecordingEvent[]>;
  replay(steps: FlowStep[], options?: { fromStepId?: string }): Promise<ReplayResult>;
}

export interface ChromiumRuntimeOptions {
  headless?: boolean;
}

export async function launchChromiumRuntime(
  options: ChromiumRuntimeOptions = {},
): Promise<ChromiumRuntime> {
  const executablePath = await resolveChromiumExecutablePath();
  const headless = options.headless ?? true;

  async function withPage<T>(callback: (page: import("playwright-core").Page) => Promise<T>) {
    const browser = await chromium.launch({
      executablePath,
      headless,
      args: ["--no-sandbox"],
    });

      const page = await browser.newPage();

      try {
        return await callback(page);
      } finally {
        await page.close();
        await browser.close();
      }
  }

  return {
    async record(target: string) {
      return withPage((page) => recordFixtureFlow(page, target));
    },
    async replay(steps: FlowStep[], options?: { fromStepId?: string }): Promise<ReplayResult> {
      return withPage(async (page) => {
        const startIndex = getReplayStartIndex(steps, options?.fromStepId);
        const replaySteps = steps.slice(startIndex);
        const results: ReplayStepResult[] = [];

        for (const step of replaySteps) {
          await executeStep(page, step);
          results.push({
            stepId: step.id,
            kind: step.kind,
            status: "passed",
          });
        }

        return {
          status: "passed",
          steps: results,
        };
      });
    },
  };
}

function getReplayStartIndex(steps: FlowStep[], fromStepId?: string) {
  if (!fromStepId) {
    return 0;
  }

  const targetStepIndex = steps.findIndex((step) => step.id === fromStepId);

  if (targetStepIndex === -1) {
    throw new Error(`Flow step not found: ${fromStepId}`);
  }

  for (let index = targetStepIndex; index >= 0; index -= 1) {
    if (steps[index]?.kind === "open") {
      return index;
    }
  }

  return targetStepIndex;
}

async function executeStep(page: import("playwright-core").Page, step: FlowStep) {
  switch (step.kind) {
    case "open":
      if (!step.url) {
        throw new Error("Open step is missing a url");
      }

      await page.goto(step.url);
      return;
    case "click":
      await resolveLocator(page, step.locator).click();
      return;
    case "input":
      await resolveLocator(page, step.locator).fill(step.value ?? "");
      return;
    case "assert":
      await assertStep(page, step.assertion);
      return;
    default:
      throw new Error(`Unsupported replay step kind: ${step.kind}`);
  }
}

function resolveLocator(
  page: import("playwright-core").Page,
  locator: FlowLocator | undefined,
) {
  if (!locator) {
    throw new Error("Replay step is missing a locator");
  }

  if (locator.role) {
    return page.getByRole(locator.role as Parameters<typeof page.getByRole>[0], {
      name: locator.name,
    });
  }

  if (locator.selector) {
    return page.locator(locator.selector);
  }

  throw new Error("Replay step locator is unsupported");
}

async function assertStep(
  page: import("playwright-core").Page,
  assertion: FlowAssertion | undefined,
) {
  if (!assertion) {
    throw new Error("Assert step is missing an assertion");
  }

  if (assertion.type === "textVisible") {
    await page.getByText(assertion.value, { exact: true }).waitFor({ state: "visible" });
    return;
  }

  throw new Error(`Unsupported assertion type: ${assertion.type}`);
}
