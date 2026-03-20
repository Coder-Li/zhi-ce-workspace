import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { executeFlow } from "./executionEngine";

let fixturePath = "";
let fixtureUrl = "";

beforeEach(async () => {
  const fixtureDirectory = await mkdtemp(join(process.cwd(), ".execution-engine-"));
  fixturePath = join(fixtureDirectory, "login.html");
  fixtureUrl = pathToFileURL(fixturePath).href;

  await writeFile(
    fixturePath,
    `<!doctype html>
<html lang="en">
  <body>
    <button type="button">Submit</button>
    <p id="message" hidden>Welcome</p>
    <script>
      document.querySelector("button").addEventListener("click", () => {
        document.querySelector("#message").hidden = false;
      });
    </script>
  </body>
</html>`,
  );
});

afterEach(async () => {
  if (fixturePath) {
    await rm(fixturePath, { force: true });
    await rm(dirname(fixturePath), { force: true, recursive: true });
  }
});

describe("executionEngine", () => {
  it(
    "replays click and assert steps deterministically",
    async () => {
      const result = await executeFlow({
        steps: [
          { kind: "open", url: fixtureUrl },
          { kind: "click", locator: { role: "button", name: "Submit" } },
          { kind: "assert", assertion: { type: "textVisible", value: "Welcome" } },
        ],
      });

      expect(result.status).toBe("passed");
    },
    20000,
  );
});
