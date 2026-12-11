"use client";

import { useEffect, useState } from "react";
import { prefersReducedMotion } from "./motion-preferences";

export const DESKTOP_SCENE_QUERY = "(min-width: 768px) and (pointer: fine)";
const DESKTOP_DELAY_MS = 2000;
const SCROLL_IDLE_MS = 400;
const INTERACTIONS = ["scroll", "pointerdown", "touchstart", "keydown"] as const;

interface NavigatorWithConnection extends Navigator {
  connection?: { saveData?: boolean };
}

const wantsLessData = (): boolean =>
  Boolean((navigator as NavigatorWithConnection).connection?.saveData);

// The WebGL scene never mounts during the first paint or in the middle of a scroll: desktop waits
// 2 s, mobile the first interaction, and each interaction pushes the mount 400 ms past the last one.
export const useDeferredScene = (): boolean => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (ready || prefersReducedMotion() || wantsLessData()) return;
    const mount = () => setReady(true);
    let idleTimer = 0;
    const startTimer = window.matchMedia(DESKTOP_SCENE_QUERY).matches
      ? window.setTimeout(mount, DESKTOP_DELAY_MS)
      : 0;

    const onInteraction = () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(mount, SCROLL_IDLE_MS);
    };

    INTERACTIONS.forEach((event) =>
      window.addEventListener(event, onInteraction, { passive: true })
    );
    return () => {
      window.clearTimeout(startTimer);
      window.clearTimeout(idleTimer);
      INTERACTIONS.forEach((event) => window.removeEventListener(event, onInteraction));
    };
  }, [ready]);

  return ready;
};
