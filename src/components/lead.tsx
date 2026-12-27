import type { ReactNode } from "react";

/** What a view or a step is about, said above it. */
export function Lead({ children }: { children: ReactNode }) {
  return (
    <p className="py-3 text-center text-lg leading-snug font-medium">
      {children}
    </p>
  );
}
