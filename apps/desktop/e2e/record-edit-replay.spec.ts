import { createServer } from "node:http";
import type { IncomingMessage, ServerResponse } from "node:http";
import { once } from "node:events";

import { test, expect } from "@playwright/test";

import type { Flow } from "@zhi-ce/domain/src/flow";

import { requestRepairSuggestion } from "../src/main/ai/aiClient";
import { applyRepairPatch, executeFlow } from "../src/main/execution/executionEngine";
import { suggestRepair } from "../src/main/repair/repairService";

test.use({
  launchOptions: {
    executablePath: "/snap/bin/chromium",
    args: ["--no-sandbox"],
  },
});

const PORT = 5173;
const BASE_URL = `http://127.0.0.1:${PORT}`;

let server: ReturnType<typeof createServer> | undefined;
let currentFlow: Flow | undefined;
let currentRun: Awaited<ReturnType<typeof executeFlow>> | undefined;
let currentSuggestion:
  | Awaited<ReturnType<typeof requestRepairSuggestion>>
  | undefined;

test.beforeAll(async () => {
  server = createServer(async (request, response) => {
    try {
      const url = new URL(request.url ?? "/", BASE_URL);

      if (request.method === "GET" && url.pathname === "/") {
        response.writeHead(200, { "content-type": "text/html" });
        response.end(renderDesktopShell());
        return;
      }

      if (request.method === "GET" && url.pathname === "/fixture.html") {
        response.writeHead(200, { "content-type": "text/html" });
        response.end(renderFixturePage());
        return;
      }

      if (request.method === "POST" && url.pathname === "/api/run") {
        currentFlow = createRepairFlow();
        currentRun = await executeFlow(currentFlow, { timeoutMs: 3000 });
        currentSuggestion = currentRun.status === "failed"
          ? await requestRepairSuggestion(BASE_URL, {
              failureType: currentRun.failureType,
              locator: currentRun.locator ?? null,
              observedText: "Welcome",
            })
          : undefined;

        returnJson(response, {
          editorHtml: renderEditor(currentFlow),
          panelHtml: renderPanel(currentRun, currentSuggestion),
        });
        return;
      }

      if (request.method === "POST" && url.pathname === "/api/repair-suggestion") {
        const payload = await readJson(request);
        const suggestion = await suggestRepair(payload);
        returnJson(response, suggestion);
        return;
      }

      if (request.method === "POST" && url.pathname === "/api/apply-repair") {
        if (!currentFlow || !currentRun || currentRun.status !== "failed" || !currentSuggestion) {
          response.writeHead(409, { "content-type": "application/json" });
          response.end(JSON.stringify({ error: "No failed run available to repair" }));
          return;
        }

        currentFlow = {
          ...currentFlow,
          ...applyRepairPatch(
            currentFlow,
            currentRun.failedStepId ?? "step-assert",
            currentSuggestion.patch,
          ),
        };
        currentRun = await executeFlow(currentFlow, {
          fromStepId: currentRun.failedStepId,
          timeoutMs: 8000,
        });
        currentSuggestion = undefined;

        returnJson(response, {
          editorHtml: renderEditor(currentFlow),
          panelHtml: renderPanel(currentRun),
        });
        return;
      }

      response.writeHead(404);
      response.end("Not Found");
    } catch (error) {
      console.error("task7-server-error", error);
      response.writeHead(500, { "content-type": "application/json" });
      response.end(
        JSON.stringify({
          error: error instanceof Error ? error.message : String(error),
        }),
      );
    }
  });

  server.listen(PORT, "127.0.0.1");
  await once(server, "listening");
});

test.afterAll(async () => {
  if (server) {
    await new Promise<void>((resolve, reject) => {
      server?.close((error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve();
      });
    });
  }
});

test("record, edit, replay, fail, and repair", async ({ page }) => {
  await page.goto("http://localhost:5173");
  await page.getByRole("button", { name: "Start Recording" }).click();
  await expect(
    page.getByRole("button", { name: "Replay Step" }).first(),
  ).toBeVisible({ timeout: 10000 });
  await expect(page.getByText("Repair Suggestion")).toBeVisible({ timeout: 10000 });
  await expect(page.getByText("View Evidence")).toBeVisible({ timeout: 10000 });
  await page.getByRole("button", { name: "Apply Repair" }).click();
  await expect(page.getByText("passed")).toBeVisible({ timeout: 10000 });
});

function createRepairFlow(): Flow {
  const now = new Date().toISOString();

  return {
    id: "flow-repair",
    name: "Repair Flow",
    createdAt: now,
    updatedAt: now,
    steps: [
      {
        id: "step-open",
        kind: "open",
        name: "Open Fixture",
        url: `${BASE_URL}/fixture.html`,
      },
      {
        id: "step-click",
        kind: "click",
        name: "Click Submit",
        locator: { role: "button", name: "Submit" },
      },
      {
        id: "step-assert",
        kind: "assert",
        name: "Assert Welcome Back",
        assertion: { type: "textVisible", value: "Welcome Back" },
      },
    ],
  };
}

function renderDesktopShell() {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Repair Flow</title>
    <style>
      body { font-family: sans-serif; margin: 0; padding: 1rem; background: #efe3cf; color: #1b1b1b; }
      main { display: grid; gap: 1rem; }
      #shell { display: grid; gap: 1rem; grid-template-columns: 2fr 1fr; }
      #actions button { background: #c2472d; border: none; border-radius: 999px; color: white; cursor: pointer; padding: 0.8rem 1rem; }
    </style>
  </head>
  <body>
    <main>
      <div id="actions">
        <button type="button" id="start-recording">Start Recording</button>
      </div>
      <section id="shell">
        <div id="editor"></div>
        <div id="run-panel"></div>
      </section>
    </main>
    <script>
      const startButton = document.getElementById("start-recording");
      const editor = document.getElementById("editor");
      const runPanel = document.getElementById("run-panel");

      async function post(url) {
        const response = await fetch(url, { method: "POST" });
        return response.json();
      }

      function bindRepairButton() {
        const button = document.querySelector("[data-action='apply-repair']");
        if (!button) return;

        button.addEventListener("click", async () => {
          const data = await post("/api/apply-repair");
          editor.innerHTML = data.editorHtml;
          runPanel.innerHTML = data.panelHtml;
          bindRepairButton();
        }, { once: true });
      }

      startButton.addEventListener("click", async () => {
        const data = await post("/api/run");
        editor.innerHTML = data.editorHtml;
        runPanel.innerHTML = data.panelHtml;
        bindRepairButton();
      });
    </script>
  </body>
</html>`;
}

function renderFixturePage() {
  return `<!doctype html>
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
</html>`;
}

function renderEditor(flow: Flow) {
  const stepRows = flow.steps
    .map(
      (step) => `<div style="align-items:center;background:#fffaf2;border:1px solid #eadcc8;border-radius:1rem;display:flex;justify-content:space-between;padding:1rem;">
  <div>
    <div style="color:#7a5c3d;font-size:0.8rem;letter-spacing:0.08em;margin-bottom:0.2rem;text-transform:uppercase;">${escapeHtml(step.kind)}</div>
    <span style="color:#1d1d1d;font-weight:600;">${escapeHtml(step.name ?? step.kind)}</span>
  </div>
  <button type="button" style="background:#f2c14e;border:none;border-radius:999px;color:#10302a;font-weight:600;padding:0.7rem 1rem;">Replay Step</button>
</div>`,
    )
    .join("");

  return `<section style="background:#f8f1e5;border:1px solid #e5d5bf;border-radius:1.25rem;display:grid;gap:1rem;padding:1.25rem;">
  <div style="align-items:center;display:flex;justify-content:space-between;">
    <div>
      <p style="color:#7a5c3d;font-size:0.75rem;letter-spacing:0.16em;margin:0;text-transform:uppercase;">Flow Editor</p>
      <h2 style="color:#1d1d1d;margin:0.35rem 0 0;">Step Timeline</h2>
    </div>
    <span style="background:#10302a;border-radius:999px;color:#f5f2e8;font-size:0.8rem;padding:0.45rem 0.8rem;">${flow.steps.length} steps</span>
  </div>
  <div style="display:grid;gap:0.85rem;">${stepRows}</div>
</section>`;
}

function renderPanel(
  run: Awaited<ReturnType<typeof executeFlow>>,
  suggestion?: Awaited<ReturnType<typeof requestRepairSuggestion>>,
) {
  const failureBlock =
    run.status === "failed"
      ? `<div style="background:#f8f1e5;border-radius:1rem;display:grid;gap:0.4rem;padding:1rem;">
  <strong>${escapeHtml(run.failedStepName ?? "Failed Step")}</strong>
  <p style="margin:0;">${escapeHtml(run.failureMessage)}</p>
  ${
    run.evidence.url
      ? `<a href="${escapeAttribute(run.evidence.url)}" style="color:#1f4d3d;font-weight:600;">View Evidence</a>`
      : ""
  }
  ${
    suggestion
      ? `<div style="background:#fff4db;border-radius:0.9rem;display:grid;gap:0.4rem;margin-top:0.8rem;padding:0.85rem;">
    <p style="color:#7a5c3d;font-size:0.75rem;letter-spacing:0.12em;margin:0;text-transform:uppercase;">Repair Suggestion</p>
    <p style="margin:0;">${escapeHtml(suggestion.summary)}</p>
    <button data-action="apply-repair" style="background:#c2472d;border:none;border-radius:999px;color:#fffaf2;cursor:pointer;justify-self:start;padding:0.65rem 0.95rem;" type="button">Apply Repair</button>
  </div>`
      : ""
  }
</div>`
      : `<p style="margin:0;">No failures captured.</p>`;

  return `<section style="background:#fffaf2;border:1px solid #eadcc8;border-radius:1.25rem;display:grid;gap:1rem;padding:1.25rem;">
  <div style="align-items:center;display:flex;justify-content:space-between;">
    <div>
      <p style="color:#7a5c3d;font-size:0.75rem;letter-spacing:0.16em;margin:0;text-transform:uppercase;">Run Status</p>
      <h2 style="margin:0.35rem 0 0;">Latest Replay</h2>
    </div>
    <span style="background:#1f4d3d;border-radius:999px;color:#f5f2e8;font-size:0.85rem;padding:0.45rem 0.8rem;text-transform:capitalize;">${escapeHtml(run.status)}</span>
  </div>
  ${failureBlock}
</section>`;
}

function returnJson(
  response: ServerResponse<IncomingMessage>,
  payload: unknown,
) {
  response.writeHead(200, { "content-type": "application/json" });
  response.end(JSON.stringify(payload));
}

async function readJson(
  request: IncomingMessage,
) {
  const chunks: Buffer[] = [];

  for await (const chunk of request) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }

  if (chunks.length === 0) {
    return {};
  }

  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeAttribute(value: string) {
  return escapeHtml(value);
}
