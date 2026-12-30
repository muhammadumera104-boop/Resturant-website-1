"use client";
export function ErrorView({ reset }: { reset: () => void }) {
  return (
    <div className="wrap grid min-h-[60vh] content-center justify-items-start gap-4 py-16" role="alert">
      <h1 className="text-3xl font-bold">Something broke on our side</h1>
      <p className="text-lg">Please try again. If it keeps happening, call the restaurant.</p>
      <button className="btn" onClick={reset}>Try again</button>
    </div>
  );
}
