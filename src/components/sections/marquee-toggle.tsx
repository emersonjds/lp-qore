"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { accessibleLabels } from "@/config/accessible-labels";
import { coverageContent } from "@/config/coverage";

interface MarqueeToggleProps {
  stripId: string;
}

export const MarqueeToggle = ({ stripId }: MarqueeToggleProps) => {
  const [isMounted, setIsMounted] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => setIsMounted(true), []);

  if (!isMounted) return null;

  const toggle = () => {
    const nextPaused = !isPaused;
    document.getElementById(stripId)?.setAttribute("data-paused", String(nextPaused));
    setIsPaused(nextPaused);
  };

  const Icon = isPaused ? Play : Pause;
  return (
    <span className="marquee-toggle">
      <Button
        type="button"
        variant="outline"
        aria-pressed={isPaused}
        aria-label={
          isPaused ? accessibleLabels.marqueeToggle.resume : accessibleLabels.marqueeToggle.pause
        }
        onClick={toggle}
        className="px-3"
      >
        <Icon aria-hidden="true" className="size-4" />
        {isPaused ? coverageContent.resume : coverageContent.pause}
      </Button>
    </span>
  );
};
