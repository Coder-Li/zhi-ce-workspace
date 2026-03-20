import React from "react";

export interface FlowSidebarProps {
  flows: Array<{ id: string; name: string }>;
  selectedFlowId?: string;
}

export function FlowSidebar({ flows, selectedFlowId }: FlowSidebarProps) {
  return (
    <aside style={sidebarStyle}>
      <div>
        <p style={eyebrowStyle}>Flows</p>
        <h2 style={sectionTitleStyle}>Library</h2>
      </div>

      <div style={flowListStyle}>
        {flows.map((flow) => (
          <div
            key={flow.id}
            style={{
              ...flowCardStyle,
              ...(flow.id === selectedFlowId ? selectedFlowCardStyle : undefined),
            }}
          >
            <span>{flow.name}</span>
          </div>
        ))}
      </div>
    </aside>
  );
}

const sidebarStyle: React.CSSProperties = {
  background: "#10302a",
  borderRadius: "1.25rem",
  color: "#f5f2e8",
  display: "grid",
  gap: "1rem",
  padding: "1.25rem",
};

const eyebrowStyle: React.CSSProperties = {
  fontSize: "0.75rem",
  letterSpacing: "0.18em",
  margin: 0,
  textTransform: "uppercase",
};

const sectionTitleStyle: React.CSSProperties = {
  fontSize: "1.4rem",
  margin: "0.35rem 0 0",
};

const flowListStyle: React.CSSProperties = {
  display: "grid",
  gap: "0.75rem",
};

const flowCardStyle: React.CSSProperties = {
  background: "rgba(245, 242, 232, 0.08)",
  border: "1px solid rgba(245, 242, 232, 0.1)",
  borderRadius: "0.9rem",
  padding: "0.9rem 1rem",
};

const selectedFlowCardStyle: React.CSSProperties = {
  background: "#f2c14e",
  borderColor: "#f2c14e",
  color: "#10302a",
  fontWeight: 600,
};
