import { useState } from "react";

/**
 * A whole number typed by hand. What is typed stays as it is until the field is
 * left: dropping the dot of "12.5" on the way would make it 125.
 */
export function useTypedNumber(onNumber: (value: number) => void) {
  const [typed, setTyped] = useState<string | null>(null);
  return {
    /** What the field holds while typed in; null once left. */
    typed,
    type(text: string) {
      const kept = text.replace(/[^\d.,-]/g, "").replace(/^(\d{3})\d+/, "$1");
      setTyped(kept);
      onNumber(Number(/^\d*/.exec(kept)![0]));
    },
    leave: () => setTyped(null),
  };
}
