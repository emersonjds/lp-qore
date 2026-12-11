"use client";

import { Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { featureScreens } from "@/components/simulated-screens/platform-screens";
import { cn } from "@/lib/utils";
import type { FeatureTab } from "@/types";

const ACTIVE_BAND = "-45% 0px -45% 0px";

interface FeaturesStoryProps {
  steps: readonly FeatureTab[];
}

const stepNumber = (index: number) => String(index + 1).padStart(2, "0");

export const FeaturesStory = ({ steps }: FeaturesStoryProps) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting)
            setActiveIndex(Number(entry.target.getAttribute("data-story-step")));
        }),
      { rootMargin: ACTIVE_BAND }
    );
    list.querySelectorAll("[data-story-step]").forEach((step) => observer.observe(step));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="lg:motion-safe:grid lg:motion-safe:grid-cols-12 lg:motion-safe:gap-8">
      <ol
        ref={listRef}
        className="grid gap-6 lg:motion-safe:col-span-5 lg:motion-safe:gap-0 lg:motion-reduce:grid-cols-2"
      >
        {steps.map((step, index) => {
          const Screen = featureScreens[step.id];
          const isActive = index === activeIndex;
          return (
            <li
              key={step.id}
              data-story-step={index}
              data-active={isActive ? "" : undefined}
              className="reveal rounded-xl border border-border/60 bg-card p-5 shadow-sm md:p-8 lg:motion-safe:flex lg:motion-safe:min-h-[70vh] lg:motion-safe:flex-col lg:motion-safe:justify-center lg:motion-safe:rounded-none lg:motion-safe:border-0 lg:motion-safe:bg-transparent lg:motion-safe:p-0 lg:motion-safe:shadow-none"
            >
              <p data-story-label className="text-eyebrow text-primary uppercase">
                {`${stepNumber(index)} · ${step.label}`}
              </p>
              <h3
                className={cn(
                  "mt-3 font-display text-headline-md text-balance text-foreground transition-colors duration-300",
                  !isActive && "lg:motion-safe:text-muted-foreground"
                )}
              >
                {step.title}
              </h3>
              <p className="mt-3 max-w-[44ch] text-body-lg text-muted-foreground">
                {step.description}
              </p>
              <ul data-story-bullets className="mt-5 grid gap-2.5">
                {step.bullets.map((bullet) => (
                  <li key={bullet} className="flex gap-3 text-body-md text-foreground">
                    <Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-primary" />
                    {bullet}
                  </li>
                ))}
              </ul>
              {step.note && <p className="mt-4 text-label-md text-muted-foreground">{step.note}</p>}
              <div className="mt-6 lg:motion-safe:hidden">
                <Screen label={step.title} />
              </div>
            </li>
          );
        })}
      </ol>
      <div className="hidden lg:motion-safe:col-span-7 lg:motion-safe:block">
        <div
          data-story-window
          className="grid h-[min(640px,80vh)] grid-rows-[minmax(0,1fr)] rounded-2xl p-3 shadow-float bg-mesh-dark lg:sticky lg:top-24"
        >
          {steps.map((step, index) => {
            const Screen = featureScreens[step.id];
            const isActive = index === activeIndex;
            return (
              <div
                key={step.id}
                data-story-screen
                data-active={isActive ? "" : undefined}
                inert={!isActive}
                className={cn(
                  "col-start-1 row-start-1 min-h-0 transition-[opacity,translate] duration-300 ease-out-expo",
                  !isActive && "pointer-events-none translate-y-3 opacity-0"
                )}
              >
                <Screen label={step.title} className="h-full" />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
