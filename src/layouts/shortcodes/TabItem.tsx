import React from "react";

function TabItem({ label, children }: { label: string; children: React.ReactNode }) {
  return <div data-label={label}>{children}</div>;
}

export default TabItem;
