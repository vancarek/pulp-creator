import type { ReactNode } from "react";

import { BackLink } from "@/components/back-link";
import { Lead, LeadLine } from "@/components/lead";
import { SectionHeading } from "@/components/section-heading";
import { cn } from "@/lib/utils";

/**
 * A page that is one choice between poster cards: the title, what to pick
 * (bold) and what to know about it, then the cards. The same places on every
 * such page, so going from one to the next only swaps the words.
 */
export function ChoiceView({
  title,
  backTo,
  prompt,
  about,
  children,
}: {
  title: string;
  /** The page before, if there is one. */
  backTo?: string;
  prompt: string;
  /** A line to a sentence. */
  about: string[];
  children: ReactNode;
}) {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-4 lg:max-w-none">
      {/* The way back stands beside the title, so it doesn't push it down. */}
      <div className="relative">
        {backTo && (
          <div className="absolute inset-y-0 left-0 flex items-center">
            <BackLink to={backTo} label="Wróć" />
          </div>
        )}
        <SectionHeading
          as="h1"
          className={cn(backTo && "sm:px-24")}
          titleClassName="text-4xl whitespace-nowrap sm:text-5xl"
        >
          {title}
        </SectionHeading>
      </div>
      <Lead>
        <LeadLine bold>{prompt}</LeadLine>
        {about.map((line) => (
          <LeadLine key={line}>{line}</LeadLine>
        ))}
      </Lead>
      {children}
    </section>
  );
}

/** The cards themselves: two in a row wherever they fit. */
export function ChoiceList({ children }: { children: ReactNode }) {
  return <ul className="grid gap-4 *:flex sm:grid-cols-2">{children}</ul>;
}
