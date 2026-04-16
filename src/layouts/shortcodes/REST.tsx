import React from "react";

function REST({ method, endpoint, children }: { method: string; endpoint: string; children: React.ReactNode }) {
  const methodColor = {
    GET: "bg-blue-100 text-blue-800",
    POST: "bg-green-100 text-green-800",
    PUT: "bg-yellow-100 text-yellow-800",
    DELETE: "bg-red-100 text-red-800",
    PATCH: "bg-purple-100 text-purple-800",
  };

  return (
    <div className="border-l-4 border-gray-300 pl-4 py-2 my-4">
      <div className="flex items-center gap-2 mb-2">
        <span className={`px-2 py-1 rounded font-semibold text-sm ${methodColor[method as keyof typeof methodColor] || "bg-gray-100"}`}>
          {method}
        </span>
        <code className="text-gray-800">{endpoint}</code>
      </div>
      <div className="text-gray-700">{children}</div>
    </div>
  );
}

export default REST;
