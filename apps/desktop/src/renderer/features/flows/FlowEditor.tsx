import React from "react";

import type { FlowStep } from "@zhi-ce/domain/src/flow";

export interface FlowEditorProps {
  flow: { steps: Array<Pick<FlowStep, "id" | "kind" | "name">> };
  onReplayStep: (id: string) => void;
}

export function FlowEditor({ flow, onReplayStep }: FlowEditorProps) {
  return (
    <section style={panelStyle}>
      <div style={panelHeaderStyle}>
        <div>
          <p style={eyebrowStyle}>Flow Editor</p>
          <h2 style={panelTitleStyle}>Step Timeline</h2>
        </div>
        <span style={badgeStyle}>{flow.steps.length} steps</span>
      </div>

      <div style={stepListStyle}>
        {flow.steps.map((step) => (
          <div key={step.id} style={stepRowStyle}>
            <div>
              <div style={stepKindStyle}>{step.kind}</div>
              <span style={stepNameStyle}>{step.name}</span>
            </div>
            <button
              type="button"
              onClick={() => step.id && onReplayStep(step.id)}
              style={buttonStyle}
            >
              Replay Step
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}

const panelStyle: React.CSSProperties = {
  background: "#f8f1e5",
  border: "1px solid #e5d5bf",
  borderRadius: "1.25rem",
  display: "grid",
  gap: "1rem",
  padding: "1.25rem",
};

const panelHeaderStyle: React.CSSProperties = {
  alignItems: "center",
  display: "flex",
  justifyContent: "space-between",
};

const eyebrowStyle: React.CSSProperties = {
  color: "#7a5c3d",
  fontSize: "0.75rem",
  letterSpacing: "0.16em",
  margin: 0,
  textTransform: "uppercase",
};

const panelTitleStyle: React.CSSProperties = {
  color: "#1d1d1d",
  margin: "0.35rem 0 0",
};

const badgeStyle: React.CSSProperties = {
  background: "#10302a",
  borderRadius: "999px",
  color: "#f5f2e8",
  fontSize: "0.8rem",
  padding: "0.45rem 0.8rem",
};

const stepListStyle: React.CSSProperties = {
  display: "grid",
  gap: "0.85rem",
};

const stepRowStyle: React.CSSProperties = {
  alignItems: "center",
  background: "#fffaf2",
  border: "1px solid #eadcc8",
  borderRadius: "1rem",
  display: "flex",
  justifyContent: "space-between",
  padding: "1rem",
};

const stepKindStyle: React.CSSProperties = {
  color: "#7a5c3d",
  fontSize: "0.8rem",
  letterSpacing: "0.08em",
  marginBottom: "0.2rem",
  textTransform: "uppercase",
};

const stepNameStyle: React.CSSProperties = {
  color: "#1d1d1d",
  fontWeight: 600,
};

const buttonStyle: React.CSSProperties = {
  background: "#f2c14e",
  border: "none",
  borderRadius: "999px",
  color: "#10302a",
  cursor: "pointer",
  fontWeight: 600,
  padding: "0.7rem 1rem",
};
