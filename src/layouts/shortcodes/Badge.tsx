import React from "react";

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block bg-gray-200 rounded px-3 py-1 text-sm font-semibold text-gray-700 mr-2">
      {children}
    </span>
  );
}

export default Badge;
