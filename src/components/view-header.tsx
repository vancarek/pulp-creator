import { BackLink } from "@/components/back-link";
import { SectionHeading } from "@/components/section-heading";
import type { ReactNode } from "react";

/** A sub-view's top: back to the sheet, then the view's title. */
export function ViewHeader({
  backTo,
  backLabel,
  titleClassName,
  children,
}: {
  backTo: string;
  backLabel: string;
  titleClassName?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3">
      <BackLink to={backTo} label={backLabel} />
      <SectionHeading as="h1" titleClassName={titleClassName}>
        {children}
      </SectionHeading>
    </div>
  );
}
