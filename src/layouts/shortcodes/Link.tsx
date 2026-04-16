import React from "react";

function Link({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" style={{ display: "block" }}>
      {children}
    </a>
  );
}

export default Link;
