// @vitest-environment jsdom

import React from "react";

import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import type { Flow } from "@zhi-ce/domain/src/flow";

import { App } from "./App";

it("records a flow and replaces the timeline with recorded steps", async () => {
  const recordedFlow: Flow = {
    id: "flow-recorded",
    name: "Recorded login flow",
    createdAt: "2026-03-24T00:00:00.000Z",
    updatedAt: "2026-03-24T00:00:00.000Z",
    steps: [
      { id: "step-1", kind: "open", name: "Open login.html", url: "file:///login.html" },
      {
        id: "step-2",
        kind: "input",
        name: "Fill #username",
        locator: { selector: "#username" },
        value: "lee",
      },
    ],
  };
  const api = {
    flows: {
      replayFromStep: vi.fn().mockResolvedValue({ status: "passed", steps: [] }),
      recordFlow: vi.fn().mockResolvedValue(recordedFlow),
    },
  };

  render(<App api={api} />);

  fireEvent.click(screen.getByRole("button", { name: "Start Recording" }));

  expect(api.flows.recordFlow).toHaveBeenCalledWith("apps/desktop/test-fixtures/login.html");
  expect(await screen.findByText("Fill #username")).toBeInTheDocument();
  expect(screen.getByText("Recorded login flow")).toBeInTheDocument();
  expect(screen.queryByText("Open Login Page")).not.toBeInTheDocument();
});
