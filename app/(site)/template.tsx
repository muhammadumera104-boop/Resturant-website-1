import { ViewTransition, type ReactNode } from "react";

/** Each page lifts in while the last one fades out. */
export default function Template({ children }: { children: ReactNode }) {
  return <ViewTransition enter="page-enter" exit="page-leave" default="none">{children}</ViewTransition>;
}
