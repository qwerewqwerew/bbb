import React from "react";

function Tab({ name, children }: { name: string; children: React.ReactNode }) {
  return <section data-name={name}>{children}</section>;
}

export default Tab;
