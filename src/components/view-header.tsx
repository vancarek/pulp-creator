import { BackLink } from "@/components/back-link";
import { SectionHeading } from "@/components/section-heading";
import type { ReactNode } from "react";

/** A sub-view's top: back to the sheet, then the view's title. */
export function ViewHeader({
  backTo,
  backLabel,
  backAtBottom = false,
  titleClassName,
  children,
}: {
  backTo: string;
  backLabel: string;
  /** On a phone, pin the way back to the bottom of the screen, by the thumb. */
  backAtBottom?: boolean;
  titleClassName?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3">
      <BackLink to={backTo} label={backLabel} atBottom={backAtBottom} />
      <SectionHeading as="h1" titleClassName={titleClassName}>
        {children}
      </SectionHeading>
    </div>
  );
}
