import { act, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { useTypedNumber } from "@/hooks/use-typed-number";

it("reads whole numbers, keeping what is typed until the field is left", () => {
  const onNumber = vi.fn();
  const { result } = renderHook(() => useTypedNumber(onNumber));
  expect(result.current.typed).toBeNull();

  for (const [text, kept, value] of [
    ["75", "75", 75],
    ["12.5", "12.5", 12],
    ["7a", "7", 7],
    ["1234", "123", 123],
    ["", "", 0],
  ] as const) {
    act(() => result.current.type(text));
    expect(result.current.typed).toBe(kept);
    expect(onNumber).toHaveBeenLastCalledWith(value);
  }

  act(() => result.current.leave());
  expect(result.current.typed).toBeNull();
});
