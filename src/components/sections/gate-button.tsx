"use client";

import dynamic from "next/dynamic";
import { useState, type ComponentProps } from "react";
import type { AuthContext } from "@/components/auth/auth-dialog";
import { Button } from "@/components/ui/button";

const loadAuthDialog = () => import("@/components/auth/auth-dialog");

const AuthDialog = dynamic(() => loadAuthDialog().then((module) => module.AuthDialog), {
  ssr: false,
});

interface GateButtonProps {
  label: string;
  context?: AuthContext;
  variant?: ComponentProps<typeof Button>["variant"];
  size?: ComponentProps<typeof Button>["size"];
  className?: string;
  cta?: string;
}

const prefetchAuthDialog = () => {
  void loadAuthDialog();
};

export const GateButton = ({ label, context, variant, size, className, cta }: GateButtonProps) => {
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
        onPointerEnter={prefetchAuthDialog}
        onFocus={prefetchAuthDialog}
        onClick={() => {
          setHasOpened(true);
          setIsOpen(true);
        }}
      >
        {label}
      </Button>
      {hasOpened && (
        <AuthDialog open={isOpen} onOpenChange={setIsOpen} intent="signup" context={context} />
      )}
    </>
  );
};
