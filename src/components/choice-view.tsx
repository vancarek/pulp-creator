import type { ReactNode } from "react";

import { BackLink } from "@/components/back-link";
import { Lead, LeadLine } from "@/components/lead";
import { SectionHeading } from "@/components/section-heading";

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
  /** A line to a sentence; none where the cards say it themselves. */
  about?: string[];
  children: ReactNode;
}) {
  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col gap-4 lg:max-w-none">
      {/* The way back's line, there even without one, so every title is at the
          same height. A phone has its own way back. */}
      <div className="h-11 max-sm:hidden">
        {backTo && <BackLink to={backTo} label="Wróć" />}
      </div>
      <SectionHeading
        as="h1"
        titleClassName="text-4xl whitespace-nowrap sm:text-5xl"
      >
        {title}
      </SectionHeading>
      <Lead className="pb-6 text-xl leading-snug sm:text-2xl sm:leading-snug">
        <span className="text-2xl leading-tight sm:text-3xl">
          <LeadLine bold>{prompt}</LeadLine>
        </span>
        {/* As wide on every such page. */}
        {about && (
          <span className="mx-auto mt-3 block max-w-2xl">
            {about.map((line) => (
              <LeadLine key={line}>{line}</LeadLine>
            ))}
          </span>
        )}
      </Lead>
      {children}
    </section>
  );
}

/** The cards themselves: two in a row wherever they fit. */
export function ChoiceList({ children }: { children: ReactNode }) {
  return <ul className="grid gap-4 *:flex sm:grid-cols-2">{children}</ul>;
}
