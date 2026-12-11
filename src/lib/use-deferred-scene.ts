"use client";

import { useEffect, useState } from "react";

export const DESKTOP_SCENE_QUERY = "(min-width: 768px) and (pointer: fine)";
const DESKTOP_DELAY_MS = 300;
const SCROLL_IDLE_MS = 400;
const INTERACTIONS = ["scroll", "pointerdown", "touchstart", "keydown"] as const;

interface NavigatorWithConnection extends Navigator {
  connection?: { saveData?: boolean };
}

const wantsLessData = (): boolean =>
  Boolean((navigator as NavigatorWithConnection).connection?.saveData);

// The WebGL scene never mounts during the first paint or in the middle of a scroll: desktop waits
// 300 ms, mobile the first interaction, and each interaction pushes the mount 400 ms past the last one.
// Under reduced motion it still mounts: the scene then paints a single static frame.
export const useDeferredScene = (): boolean => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (ready || wantsLessData()) return;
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
