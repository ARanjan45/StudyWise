"use client";

export default function InfoCard({
  message,
  type = "info",
}: {
  message: string;
  type?: "info" | "success" | "error";
}) {
  const colors = {
    info: "border-indigo-400 text-indigo-700",
    success: "border-green-400 text-green-700",
    error: "border-red-400 text-red-700",
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <div
        className={`rounded-xl border bg-white/80 backdrop-blur-md px-4 py-3 shadow-lg ${colors[type]}`}
      >
        <p className="text-sm font-medium">{message}</p>
      </div>
    </div>
  );
}
