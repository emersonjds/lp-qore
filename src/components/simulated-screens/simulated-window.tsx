import type { ReactNode } from "react";
import { simulatedScreenCopy } from "@/config/simulated-screens";
import { cn } from "@/lib/utils";

interface SimulatedWindowProps {
  title: string;
  label: string;
  badge?: ReactNode;
  className?: string;
  children: ReactNode;
}

export const SimulatedWindow = ({
  title,
  label,
  badge,
  className,
  children,
}: SimulatedWindowProps) => (
  <figure
    aria-label={label}
    className={cn("@container relative overflow-hidden rounded-lg bg-card shadow-lg", className)}
  >
    <div className="flex items-center justify-between gap-3 bg-surface-low px-4 py-3">
      <span aria-hidden="true" className="flex shrink-0 gap-2">
        <span className="size-3 rounded-full bg-rose-400" />
        <span className="size-3 rounded-full bg-amber-400" />
        <span className="size-3 rounded-full bg-emerald-400" />
      </span>
      <span className="min-w-0 flex-1 truncate text-center text-caption text-muted-foreground">
        {title}
      </span>
      <span className="shrink-0 rounded-full bg-warning-tint px-2.5 py-0.5 text-label-sm text-warning-text">
        {simulatedScreenCopy.tag}
      </span>
      {badge}
    </div>
    {children}
    <p className="border-t border-surface-container px-4 py-2 text-right text-caption text-muted-foreground">
      {simulatedScreenCopy.footer}
    </p>
  </figure>
);
