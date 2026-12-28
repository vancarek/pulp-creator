import type { ComponentProps } from "react";

import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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

/** A line of the card with a few answers to pick from. */
export function SelectField({
  label,
  placeholder,
  options,
  value,
  onValue,
  className,
}: {
  label: string;
  placeholder: string;
  options: string[];
  value: string;
  onValue: (value: string) => void;
  className?: string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <Select
        value={value || null}
        onValueChange={(picked) => onValue(picked ?? "")}
      >
        <SelectLabel className="pulp-label text-lg leading-tight">
          {label}
        </SelectLabel>
        <SelectTrigger className={className}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {option}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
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
