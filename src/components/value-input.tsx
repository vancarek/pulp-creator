import { useTypedNumber } from "@/hooks/use-typed-number";
import { cn } from "@/lib/utils";
import { VALUE_BOX } from "@/lib/value-box";

/**
 * A large value box to type the wanted value in. The value follows while
 * typing; one out of reach turns into the nearest possible on leaving.
 */
export function ValueInput({
  label,
  value,
  readOnly,
  className,
  onValue,
}: {
  label: string;
  value: number;
  readOnly?: boolean;
  className?: string;
  onValue: (value: number) => void;
}) {
  const { typed, type, leave } = useTypedNumber(onValue);
  return (
    <input
      aria-label={label}
      inputMode="numeric"
      autoComplete="off"
      readOnly={readOnly}
      className={cn(
        VALUE_BOX.lg,
        "p-0 text-center transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
        className,
      )}
      value={typed ?? value}
      // On the click, not on focus: Safari drops a selection made before the
      // button is let go, and the digits would land beside the old value.
      onClick={(event) => event.currentTarget.select()}
      onChange={(event) => type(event.target.value)}
      onBlur={leave}
      onKeyDown={(event) => {
        if (event.key === "Enter") event.currentTarget.blur();
      }}
    />
  );
}
