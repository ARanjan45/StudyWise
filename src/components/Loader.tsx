"use client";

export default function Loader({ text }: { text?: string }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="rounded-2xl bg-white/80 px-6 py-5 shadow-xl flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-500 border-t-transparent" />
        <p className="text-sm font-medium text-gray-700">
          {text || "Please wait..."}
        </p>
      </div>
    </div>
  );
}
