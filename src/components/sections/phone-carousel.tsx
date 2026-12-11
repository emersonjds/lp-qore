"use client";

import {
  Children,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  type TouchEvent,
} from "react";
import { appShowcaseContent } from "@/config/app-showcase";
import { useNearViewport } from "@/hooks/use-near-viewport";
import { prefersReducedMotion } from "@/lib/motion-preferences";
import { cn } from "@/lib/utils";

const ROTATION_INTERVAL_MS = 4000;
const SWIPE_THRESHOLD_PX = 40;

const { carousel } = appShowcaseContent;

interface PhoneCarouselProps {
  screenNames: readonly string[];
  children: ReactNode;
}

export const PhoneCarousel = ({ screenNames, children }: PhoneCarouselProps) => {
  const screens = Children.toArray(children);
  const total = screens.length;
  const rootRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef(0);
  const isNear = useNearViewport(rootRef, "0px");
  const [active, setActive] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isStopped, setIsStopped] = useState(false);

  useEffect(() => {
    if (!isNear || isPaused || isStopped || prefersReducedMotion()) return;
    const timer = window.setInterval(
      () => setActive((current) => (current + 1) % total),
      ROTATION_INTERVAL_MS
    );
    return () => window.clearInterval(timer);
  }, [isNear, isPaused, isStopped, total]);

  const goTo = (index: number) => {
    setIsStopped(true);
    setActive((index + total) % total);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const targets: Record<string, number> = {
      ArrowLeft: active - 1,
      ArrowRight: active + 1,
      Home: 0,
      End: total - 1,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    goTo(target);
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const distance = (event.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
    if (Math.abs(distance) < SWIPE_THRESHOLD_PX) return;
    goTo(active + (distance < 0 ? 1 : -1));
  };

  const handleBlur = (event: FocusEvent<HTMLDivElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setIsPaused(false);
  };

  return (
    <div
      ref={rootRef}
      role="group"
      aria-roledescription="carrossel"
      aria-label={carousel.label}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={handleBlur}
      onTouchStart={(event) => {
        touchStartX.current = event.touches[0]?.clientX ?? 0;
      }}
      onTouchEnd={handleTouchEnd}
      className="mx-auto flex w-64 flex-col items-center sm:w-72"
    >
      <div
        data-float
        className="relative w-full rounded-[2.75rem] border-[9px] border-ink-950 bg-ink-950 shadow-elevated ring-1 ring-white/10"
      >
        <span
          aria-hidden="true"
          className="absolute top-2 left-1/2 z-10 h-5 w-20 -translate-x-1/2 rounded-full bg-ink-950"
        />
        <div
          aria-live={isStopped ? "polite" : "off"}
          className="relative aspect-[9/19] touch-pan-y overflow-hidden rounded-[2.1rem] bg-background"
        >
          <div
            className="flex h-full transition-transform duration-700 ease-[var(--ease-out-expo)]"
            style={{ transform: `translateX(-${active * 100}%)` }}
          >
            {screens.map((screen, index) => (
              <div
                key={index}
                role="group"
                aria-roledescription="slide"
                aria-label={carousel.slide(index + 1, total, screenNames[index] ?? "")}
                aria-hidden={index === active ? undefined : true}
                className="h-full w-full shrink-0"
              >
                {screen}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-5 flex items-center">
        {screenNames.map((name, index) => (
          <button
            key={name}
            type="button"
            aria-label={carousel.dot(index + 1, name)}
            aria-current={index === active ? "true" : undefined}
            onClick={() => goTo(index)}
            className="flex size-11 items-center justify-center rounded-full"
          >
            <span
              aria-hidden="true"
              className={cn(
                "h-2 w-2 rounded-full bg-snow/35 transition-all",
                index === active && "w-6 bg-luz"
              )}
            />
          </button>
        ))}
      </div>
    </div>
  );
};
