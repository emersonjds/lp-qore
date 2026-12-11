"use client";

import dynamic from "next/dynamic";
import { useRef, useState, type ComponentProps, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { TrialPlan, TrialSource } from "@/lib/trial-form";

const TrialDialog = dynamic(() => import("./trial-dialog").then((module) => module.TrialDialog), {
  ssr: false,
});

interface TrialButtonProps {
  source: TrialSource;
  plan?: TrialPlan;
  variant?: ComponentProps<typeof Button>["variant"];
  size?: ComponentProps<typeof Button>["size"];
  className?: string;
  children: ReactNode;
}

export const TrialButton = ({
  source,
  plan,
  variant,
  size,
  className,
  children,
}: TrialButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <>
      <Button
        ref={triggerRef}
        type="button"
        variant={variant}
        size={size}
        className={className}
        data-cta={source}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => {
          setHasOpened(true);
          setIsOpen(true);
        }}
      >
        {children}
      </Button>
      {hasOpened && (
        <TrialDialog
          open={isOpen}
          onOpenChange={setIsOpen}
          source={source}
          plan={plan}
          returnFocusRef={triggerRef}
        />
      )}
    </>
  );
};
