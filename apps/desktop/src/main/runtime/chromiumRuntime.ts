import { chromium } from "playwright-core";

import {
  recordFixtureFlow,
  resolveChromiumExecutablePath,
} from "../recording/recorder";

export async function launchChromiumRuntime() {
  const executablePath = await resolveChromiumExecutablePath();
  const browser = await chromium.launch({
    executablePath,
    headless: true,
    args: ["--no-sandbox"],
  });

  return {
    async record(target: string) {
      const page = await browser.newPage();

      try {
        return await recordFixtureFlow(page, target);
      } finally {
        await page.close();
        await browser.close();
      }
    },
  };
}
