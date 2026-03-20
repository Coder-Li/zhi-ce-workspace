// @vitest-environment jsdom

import React from "react";

import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";

import { FlowEditor } from "./FlowEditor";

it("renders readable step rows and exposes replay actions", () => {
  render(
    <FlowEditor
      flow={{ steps: [{ id: "1", kind: "click", name: "Click Login" }] }}
      onReplayStep={() => {}}
    />,
  );

  expect(screen.getByText("Click Login")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Replay Step" })).toBeInTheDocument();
});
