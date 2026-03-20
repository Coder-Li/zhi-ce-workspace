import React from "react";

import { FlowSidebar } from "./features/flows/FlowSidebar";
import { FlowEditor } from "./features/flows/FlowEditor";
import { RecordingToolbar } from "./features/recording/RecordingToolbar";
import { RunPanel } from "./features/runs/RunPanel";

const demoFlow = {
  steps: [
    { id: "1", kind: "open", name: "Open Login Page" },
    { id: "2", kind: "input", name: "Fill Username" },
    { id: "3", kind: "click", name: "Click Login" },
  ] as const,
};

export function App() {
  return (
    <div style={appStyle}>
      <FlowSidebar
        flows={[
          { id: "smoke-login", name: "Smoke Login" },
          { id: "checkout-happy-path", name: "Checkout Happy Path" },
        ]}
        selectedFlowId="smoke-login"
      />

      <main style={mainStyle}>
        <header style={heroStyle}>
          <div>
            <p style={heroEyebrowStyle}>Local-first Desktop Runner</p>
            <h1 style={heroTitleStyle}>Deterministic browser replays for non-coding testers</h1>
          </div>
          <RecordingToolbar />
        </header>

        <div style={contentGridStyle}>
          <FlowEditor flow={demoFlow} onReplayStep={() => {}} />
          <RunPanel
            run={{
              status: "failed",
              failedStepName: "Click Login",
              failureMessage: "Expected dashboard summary to appear after replay.",
            }}
          />
        </div>
      </main>
    </div>
  );
}

const appStyle: React.CSSProperties = {
  background:
    "radial-gradient(circle at top left, rgba(242, 193, 78, 0.22), transparent 30%), #efe3cf",
  display: "grid",
  gap: "1rem",
  gridTemplateColumns: "minmax(220px, 280px) 1fr",
  minHeight: "100vh",
  padding: "1rem",
};

const mainStyle: React.CSSProperties = {
  display: "grid",
  gap: "1rem",
};

const heroStyle: React.CSSProperties = {
  background: "#fffaf2",
  border: "1px solid #eadcc8",
  borderRadius: "1.5rem",
  display: "grid",
  gap: "1rem",
  padding: "1.5rem",
};

const heroEyebrowStyle: React.CSSProperties = {
  color: "#7a5c3d",
  fontSize: "0.8rem",
  letterSpacing: "0.18em",
  margin: 0,
  textTransform: "uppercase",
};

const heroTitleStyle: React.CSSProperties = {
  color: "#1b1b1b",
  fontSize: "clamp(1.9rem, 4vw, 3rem)",
  lineHeight: 1.05,
  margin: "0.45rem 0 0",
  maxWidth: "14ch",
};

const contentGridStyle: React.CSSProperties = {
  display: "grid",
  gap: "1rem",
  gridTemplateColumns: "minmax(0, 2fr) minmax(280px, 1fr)",
};
