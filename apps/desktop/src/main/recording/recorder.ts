import { access, mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import type { Locator, Page } from "playwright-core";

import type { RecordingEvent } from "./recordingTypes";

const WORKSPACE_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../../../");
const CHROMIUM_EXECUTABLE_CANDIDATES = [
  process.env.CHROMIUM_EXECUTABLE_PATH,
  "/snap/bin/chromium",
  "/usr/bin/chromium-browser",
  "/usr/bin/chromium",
  "/usr/bin/google-chrome",
].filter((value): value is string => Boolean(value));

export async function resolveChromiumExecutablePath() {
  for (const candidate of CHROMIUM_EXECUTABLE_CANDIDATES) {
    try {
      await access(candidate);
      return candidate;
    } catch {
      continue;
    }
  }

  throw new Error("No Chromium executable found for the controlled runtime");
}

export async function recordFixtureFlow(page: Page, target: string): Promise<RecordingEvent[]> {
  const artifactDirectory = await mkdtemp(join(tmpdir(), "zhi-ce-recording-"));
  const targetPath = resolveTargetPath(target);
  const targetUrl = pathToFileURL(targetPath).href;

  await page.goto(targetUrl);

  const usernameField = page.locator("#username");
  const passwordField = page.locator("#password");
  const submitButton = page.locator("#login-button");

  const recording: RecordingEvent[] = [];

  recording.push(await createRecordingEvent(page, artifactDirectory, "open", 1));

  await usernameField.fill("lee");
  recording.push(await createRecordingEvent(page, artifactDirectory, "input", 2, usernameField, "lee"));

  await passwordField.fill("openai");
  recording.push(
    await createRecordingEvent(page, artifactDirectory, "input", 3, passwordField, "openai"),
  );

  await submitButton.click();
  recording.push(await createRecordingEvent(page, artifactDirectory, "click", 4, submitButton));

  return recording;
}

async function createRecordingEvent(
  page: Page,
  artifactDirectory: string,
  type: RecordingEvent["type"],
  stepNumber: number,
  locator?: Locator,
  value?: string,
): Promise<RecordingEvent> {
  const screenshotPath = join(artifactDirectory, `${stepNumber}-${type}.png`);

  await page.screenshot({ path: screenshotPath });

  return {
    type,
    url: page.url(),
    screenshotPath,
    locatorCandidates: locator ? await getLocatorCandidates(locator) : [],
    value,
  };
}

async function getLocatorCandidates(locator: Locator) {
  const handle = await locator.elementHandle();

  if (!handle) {
    return [];
  }

  try {
    return await handle.evaluate((node) => {
      if (!(node instanceof HTMLElement)) {
        return [];
      }

      const candidates: string[] = [];
      const id = node.getAttribute("id");
      const name = node.getAttribute("name");
      const ariaLabel = node.getAttribute("aria-label");
      const text = node.textContent?.trim();

      if (id) {
        candidates.push(`#${id}`);
      }

      if (name) {
        candidates.push(`[name="${name}"]`);
      }

      if (ariaLabel) {
        candidates.push(`[aria-label="${ariaLabel}"]`);
      }

      if (text && node.tagName === "BUTTON") {
        candidates.push(`text=${text}`);
      }

      return candidates;
    });
  } finally {
    await handle.dispose();
  }
}

function resolveTargetPath(target: string) {
  const workspaceRelativePath = resolve(WORKSPACE_ROOT, target);
  return workspaceRelativePath;
}
