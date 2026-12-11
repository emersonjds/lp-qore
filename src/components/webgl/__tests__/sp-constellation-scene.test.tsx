import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SpConstellationScene } from "../sp-constellation-scene";
import { SP_MUNICIPALITY_POINTS } from "../sp-points";

describe("SpConstellationScene", () => {
  it("renders nothing when the browser has no WebGL context", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const { container } = render(<SpConstellationScene />);
    expect(container.querySelector("canvas")).toBeNull();
  });
});

describe("SP_MUNICIPALITY_POINTS", () => {
  it("holds the 645 municipalities of SP as quantised x, y pairs", () => {
    expect(SP_MUNICIPALITY_POINTS).toHaveLength(645 * 2);
    expect(
      SP_MUNICIPALITY_POINTS.every(
        (value) => Number.isInteger(value) && value >= 0 && value <= 65535
      )
    ).toBe(true);
  });
});
