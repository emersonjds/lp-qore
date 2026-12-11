import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

type RevealStyle = CSSProperties & { "--reveal-delay": number };

const revealDelay = (delay: number): RevealStyle => ({ "--reveal-delay": delay });

// Scroll-driven CSS animation (globals.css .reveal): browsers without view timelines show the content as is.
export const Reveal = ({ children, delay = 0, className }: RevealProps) => (
  <div className={cn("reveal", className)} style={revealDelay(delay)}>
    {children}
  </div>
);
