"use client";

import dynamic from "next/dynamic";
import { useState, type ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import type { GateCompany, GateTender } from "./access-gate";

const AccessGate = dynamic(() => import("./access-gate").then((module) => module.AccessGate), {
  ssr: false,
});

interface GateButtonProps {
  label: string;
  appUrl: string | null;
  tender?: GateTender;
  cnpj?: GateCompany;
  variant?: ComponentProps<typeof Button>["variant"];
  size?: ComponentProps<typeof Button>["size"];
  className?: string;
  cta?: string;
}

export const GateButton = ({
  label,
  appUrl,
  tender,
  cnpj,
  variant,
  size,
  className,
  cta,
}: GateButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);

  return (
    <>
      <Button
        type="button"
        variant={variant}
        size={size}
        className={className}
        data-cta={cta}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => {
          setHasOpened(true);
          setIsOpen(true);
        }}
      >
        {label}
      </Button>
      {hasOpened && (
        <AccessGate
          open={isOpen}
          onOpenChange={setIsOpen}
          appUrl={appUrl}
          tender={tender}
          cnpj={cnpj}
        />
      )}
    </>
  );
};
