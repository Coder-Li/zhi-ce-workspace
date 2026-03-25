import React from "react";

export interface RecordingToolbarProps {
  isRecording?: boolean;
  onStartRecording?: () => void;
}

export function RecordingToolbar({ isRecording = false, onStartRecording }: RecordingToolbarProps) {
  return (
    <div style={toolbarStyle}>
      <button
        type="button"
        disabled={isRecording}
        onClick={onStartRecording}
        style={{ ...buttonStyle, ...primaryButtonStyle, ...(isRecording ? disabledButtonStyle : {}) }}
      >
        {isRecording ? "Recording..." : "Start Recording"}
      </button>
      <button type="button" disabled style={{ ...buttonStyle, ...disabledButtonStyle }}>
        Stop
      </button>
      <button type="button" disabled style={{ ...buttonStyle, ...disabledButtonStyle }}>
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

const disabledButtonStyle: React.CSSProperties = {
  cursor: "not-allowed",
  opacity: 0.7,
};
