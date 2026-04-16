import React from "react";

function LinkButton({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} className="block w-max bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded no-underline" target="_blank">
      {children}
    </a>
  );
}

export default LinkButton;
