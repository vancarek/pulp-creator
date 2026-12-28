import type { CSSProperties, ReactNode } from "react";

import { SectionHeading } from "@/components/section-heading";
import { Card, CardContent } from "@/components/ui/card";
import { ValueBox } from "@/components/value-box";
import { rowsFor, shadedRow } from "@/lib/column-stripes";
import { cn } from "@/lib/utils";

/**
 * Skills listed as the sheet lists them: down the columns, and on a computer a
 * line to a skill. Every other row is shaded, right across the columns.
 */
export function SkillList<Row>({
  title,
  rows,
  children,
}: {
  title: string;
  rows: Row[];
  /** Draws a row; the class carries its shade. */
  children: (row: Row, stripe: string) => ReactNode;
}) {
  return (
    <Card className="gap-0 pb-0 [--frame:var(--navy)]">
      <SectionHeading band>{title}</SectionHeading>
      <CardContent className="px-0">
        <ul
          className="grid sm:grid-flow-col sm:grid-cols-2 sm:grid-rows-[repeat(var(--two),auto)] sm:gap-x-1 lg:px-2 lg:py-2"
          style={{ "--two": rowsFor(rows.length, 2) } as CSSProperties}
        >
          {rows.map((row, index) =>
            children(
              row,
              cn(
                index % 2 === 1 && "bg-navy/10",
                shadedRow(index, rows.length, 2)
                  ? "sm:bg-navy/10"
                  : "sm:bg-transparent",
              ),
            ),
          )}
        </ul>
      </CardContent>
    </Card>
  );
}

/** A skill's name, the same in every kind of line, and what is said under it. */
export function SkillName({ name, note }: { name: string; note?: ReactNode }) {
  return (
    <span className="pulp-label min-w-0 flex-1 text-lg leading-tight lg:text-base">
      {name}
      {note && (
        <span className="block text-sm text-muted-foreground">{note}</span>
      )}
    </span>
  );
}

/** A skill no points go into: its value alone, under the others' values. */
export function LockedRow({
  name,
  note,
  value,
  className,
}: {
  name: string;
  note?: ReactNode;
  value: number;
  className?: string;
}) {
  return (
    <li
      className={cn(
        "flex items-center gap-2 px-4 py-4 lg:py-1 lg:pr-24 lg:pl-2",
        className,
      )}
    >
      <SkillName name={name} note={note} />
      <span className="flex justify-center lg:w-56">
        <ValueBox
          value={value}
          size="lg"
          className="lg:h-10 lg:w-12 lg:text-xl"
        />
      </span>
    </li>
  );
}

/** A line with nothing in it yet: what it is for, and the button to fill it. */
export function PickRow({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <li
      className={cn(
        "flex flex-col gap-2 px-4 py-4 lg:flex-row lg:items-center lg:py-1 lg:pr-24 lg:pl-2",
        className,
      )}
    >
      <SkillName name={label} />
      <div className="flex flex-col lg:w-56">{children}</div>
    </li>
  );
}
