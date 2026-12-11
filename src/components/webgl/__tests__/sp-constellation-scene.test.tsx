import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { SpConstellationScene } from "../sp-constellation-scene";
import { SP_MUNICIPALITY_COUNT, SP_POINT_GRID, SP_POINTS } from "../sp-points";

describe("SpConstellationScene", () => {
  it("renders nothing when the browser has no WebGL context", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    const { container } = render(<SpConstellationScene />);
    expect(container.querySelector("canvas")).toBeNull();
  });
});

describe("SP_POINTS", () => {
  it("covers the 645 municipalities of SP with several quantised x, y points each", () => {
    expect(SP_MUNICIPALITY_COUNT).toBe(645);
    expect(SP_POINTS.length % 2).toBe(0);
    expect(SP_POINTS.length / 2).toBeGreaterThanOrEqual(645 * 3);
    expect(
      SP_POINTS.every((value) => Number.isInteger(value) && value >= 0 && value <= SP_POINT_GRID)
    ).toBe(true);
  });
});
