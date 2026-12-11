"use client";

import dynamic from "next/dynamic";
import { useDeferredScene } from "@/lib/use-deferred-scene";

const SpConstellationScene = dynamic(
  () => import("./sp-constellation-scene").then((module) => module.SpConstellationScene),
  { ssr: false }
);

export const HeroSceneLoader = () => (useDeferredScene() ? <SpConstellationScene /> : null);
