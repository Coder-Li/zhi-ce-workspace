// @vitest-environment jsdom

import React from "react";

import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { RunPanel } from "./RunPanel";

it("shows the latest run status and failure details", () => {
  render(
    <RunPanel
      run={{
        status: "failed",
        failedStepName: "Assert Welcome",
        failureMessage: "Expected Welcome to be visible",
      }}
    />,
  );

  expect(screen.getByText("Run Status")).toBeInTheDocument();
  expect(screen.getByText("failed")).toBeInTheDocument();
  expect(screen.getByText("Assert Welcome")).toBeInTheDocument();
  expect(screen.getByText("Expected Welcome to be visible")).toBeInTheDocument();
});
