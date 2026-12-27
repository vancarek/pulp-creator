import { afterEach, describe, expect, it, vi } from "vitest";

import { coverCrop, toPortrait } from "@/lib/portrait-image";

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("coverCrop", () => {
  it("cuts the sides off a wide picture", () => {
    expect(coverCrop(2000, 587)).toEqual({
      sx: 760,
      sy: 0,
      sw: 480,
      sh: 587,
    });
  });

  it("cuts the top and bottom off a tall picture", () => {
    expect(coverCrop(480, 1000)).toEqual({
      sx: 0,
      sy: 206.5,
      sw: 480,
      sh: 587,
    });
  });
});

describe("toPortrait", () => {
  function stubImage() {
    const close = vi.fn();
    vi.stubGlobal(
      "createImageBitmap",
      vi.fn().mockResolvedValue({ width: 960, height: 1174, close }),
    );
    return close;
  }

  it("draws the picture and returns a JPEG", async () => {
    const close = stubImage();
    const context = { fillRect: vi.fn(), drawImage: vi.fn(), fillStyle: "" };
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(
      context as unknown as CanvasRenderingContext2D,
    );
    vi.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockReturnValue(
      "data:image/jpeg;base64,x",
    );

    await expect(toPortrait(new Blob())).resolves.toBe(
      "data:image/jpeg;base64,x",
    );
    expect(context.drawImage).toHaveBeenCalledOnce();
    expect(close).toHaveBeenCalledOnce();
  });

  it("fails without a canvas", async () => {
    stubImage();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    await expect(toPortrait(new Blob())).rejects.toThrow("Canvas");
  });
});
