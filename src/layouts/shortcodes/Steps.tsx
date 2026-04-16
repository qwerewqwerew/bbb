import React from "react";

function Steps({ children }: { children: React.ReactNode }) {
  return (
    <ol className="relative border-l border-gray-300 ml-4">
      {children}
    </ol>
  );
}

export default Steps;
