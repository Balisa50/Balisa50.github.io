import { ViewTransition } from "react";

/** Wraps each page so that moving between them is one continuous change. */
export default function Template({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition enter="page" exit="page" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
