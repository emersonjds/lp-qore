import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { installMatchMediaMock } from "@/test-utils/browser-mocks";
import { DESKTOP_SCENE_QUERY, useDeferredScene } from "../use-deferred-scene";

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  Reflect.deleteProperty(navigator, "connection");
});

describe("useDeferredScene", () => {
  it("mounts the scene on desktop only after 2 s", () => {
    installMatchMediaMock([DESKTOP_SCENE_QUERY]);
    const { result } = renderHook(() => useDeferredScene());
    act(() => vi.advanceTimersByTime(1999));
    expect(result.current).toBe(false);
    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe(true);
  });

  it("waits on mobile for the first interaction, then 400 ms of idle", () => {
    const { result } = renderHook(() => useDeferredScene());
    act(() => vi.advanceTimersByTime(10_000));
    expect(result.current).toBe(false);
    act(() => window.dispatchEvent(new Event("touchstart")));
    act(() => vi.advanceTimersByTime(399));
    expect(result.current).toBe(false);
    act(() => vi.advanceTimersByTime(1));
    expect(result.current).toBe(true);
  });

  it("never mounts under reduced motion", () => {
    installMatchMediaMock([DESKTOP_SCENE_QUERY, "(prefers-reduced-motion: reduce)"]);
    const { result } = renderHook(() => useDeferredScene());
    act(() => window.dispatchEvent(new Event("scroll")));
    act(() => vi.advanceTimersByTime(5000));
    expect(result.current).toBe(false);
  });

  it("never mounts with Save-Data on", () => {
    installMatchMediaMock([DESKTOP_SCENE_QUERY]);
    Object.defineProperty(navigator, "connection", {
      value: { saveData: true },
      configurable: true,
    });
    const { result } = renderHook(() => useDeferredScene());
    act(() => vi.advanceTimersByTime(5000));
    expect(result.current).toBe(false);
  });
});
