import type { CSSProperties } from "react";

type StaggerStyle = CSSProperties & Record<"--order", number>;

export const staggerStyle = (order: number): StaggerStyle => ({ "--order": order });

type RevealStyle = CSSProperties & { "--reveal-index": number };

export const revealStyle = (index: number): RevealStyle => ({ "--reveal-index": index });
