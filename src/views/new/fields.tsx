import type { ComponentProps } from "react";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

/** A line of the card to write on, under its printed label. */
export function TextField({
  label,
  onValue,
  ...props
}: { label: string; onValue: (value: string) => void } & Omit<
  ComponentProps<typeof Input>,
  "onChange"
>) {
  return (
    <label className="flex flex-col gap-1">
      <span className="pulp-label text-lg leading-tight">{label}</span>
      <Input {...props} onChange={(event) => onValue(event.target.value)} />
    </label>
  );
}

export function AreaField({
  label,
  onValue,
  ...props
}: { label: string; onValue: (value: string) => void } & Omit<
  ComponentProps<typeof Textarea>,
  "onChange"
>) {
  return (
    <label className="flex flex-col gap-1">
      <span className="pulp-label text-lg leading-tight">{label}</span>
      <Textarea {...props} onChange={(event) => onValue(event.target.value)} />
    </label>
  );
}
