import React from "react";

export interface RunPanelProps {
  run: {
    status: string;
    failedStepName?: string;
    failureMessage?: string;
  };
}

export function RunPanel({ run }: RunPanelProps) {
  return (
    <section style={panelStyle}>
      <div style={headerStyle}>
        <div>
          <p style={eyebrowStyle}>Run Status</p>
          <h2 style={titleStyle}>Latest Replay</h2>
        </div>
        <span style={statusPillStyle}>{run.status}</span>
      </div>

      {run.failedStepName ? (
        <div style={detailCardStyle}>
          <strong>{run.failedStepName}</strong>
          {run.failureMessage ? <p style={messageStyle}>{run.failureMessage}</p> : null}
        </div>
      ) : (
        <p style={messageStyle}>No failures captured.</p>
      )}
    </section>
  );
}

const panelStyle: React.CSSProperties = {
  background: "#fffaf2",
  border: "1px solid #eadcc8",
  borderRadius: "1.25rem",
  display: "grid",
  gap: "1rem",
  padding: "1.25rem",
};

const headerStyle: React.CSSProperties = {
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

const titleStyle: React.CSSProperties = {
  margin: "0.35rem 0 0",
};

const statusPillStyle: React.CSSProperties = {
  background: "#1f4d3d",
  borderRadius: "999px",
  color: "#f5f2e8",
  fontSize: "0.85rem",
  padding: "0.45rem 0.8rem",
  textTransform: "capitalize",
};

const detailCardStyle: React.CSSProperties = {
  background: "#f8f1e5",
  borderRadius: "1rem",
  display: "grid",
  gap: "0.4rem",
  padding: "1rem",
};

const messageStyle: React.CSSProperties = {
  margin: 0,
};
