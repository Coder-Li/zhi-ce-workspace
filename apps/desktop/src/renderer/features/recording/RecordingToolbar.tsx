import React from "react";

export function RecordingToolbar() {
  return (
    <div style={toolbarStyle}>
      <button type="button" style={{ ...buttonStyle, ...primaryButtonStyle }}>
        Start Recording
      </button>
      <button type="button" style={buttonStyle}>
        Stop
      </button>
      <button type="button" style={buttonStyle}>
        Replay All
      </button>
    </div>
  );
}

const toolbarStyle: React.CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: "0.75rem",
};

const buttonStyle: React.CSSProperties = {
  background: "#fffaf2",
  border: "1px solid #d6c6af",
  borderRadius: "999px",
  color: "#10302a",
  cursor: "pointer",
  fontWeight: 600,
  padding: "0.75rem 1rem",
};

const primaryButtonStyle: React.CSSProperties = {
  background: "#c2472d",
  borderColor: "#c2472d",
  color: "#fffaf2",
};
