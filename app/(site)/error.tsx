"use client";
import { ErrorView } from "@/components/error-view";

export default function SiteError({ reset }: { reset: () => void }) {
  return <ErrorView reset={reset} />;
}
