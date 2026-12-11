import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SimulatedWindowProps {
  title: string;
  label: string;
  className?: string;
  children: ReactNode;
}

export const SimulatedWindow = ({ title, label, className, children }: SimulatedWindowProps) => (
  <figure
    aria-label={label}
    className={cn("@container relative overflow-hidden rounded-xl bg-card shadow-lg", className)}
  >
    <div className="flex items-center gap-2 border-b border-border/60 px-4 py-3">
      <span aria-hidden="true" className="size-2 shrink-0 rounded-full bg-primary" />
      <span className="min-w-0 flex-1 truncate text-caption font-semibold text-foreground">
        {title}
      </span>
    </div>
    {children}
  </figure>
);
