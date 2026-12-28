import { ArrowCounterClockwiseIcon } from "@phosphor-icons/react";

import { Button } from "@/components/ui/button";

/**
 * Every skill's points taken back at once, under the step's description; in
 * sight even with nothing to take back.
 */
export function ResetPoints({
  disabled,
  onClick,
}: {
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      variant="outline"
      className="h-11 self-center text-base"
      disabled={disabled}
      onClick={onClick}
    >
      <ArrowCounterClockwiseIcon data-icon="inline-start" weight="bold" />
      Resetuj punkty
    </Button>
  );
}
