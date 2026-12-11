"use client";

import dynamic from "next/dynamic";
import { useRef, useState, type ComponentProps, type ReactNode } from "react";
import type { AuthContext, AuthIntent } from "@/components/auth/auth-dialog";
import { Button } from "@/components/ui/button";

const loadAuthDialog = () => import("@/components/auth/auth-dialog");

const AuthDialog = dynamic(() => loadAuthDialog().then((module) => module.AuthDialog), {
  ssr: false,
});

export interface AuthButtonProps {
  intent?: AuthIntent;
  context?: AuthContext;
  href?: string;
  variant?: ComponentProps<typeof Button>["variant"];
  size?: ComponentProps<typeof Button>["size"];
  className?: string;
  cta?: string;
  children: ReactNode;
}

const prefetchAuthDialog = () => {
  void loadAuthDialog();
};

export const AuthButton = ({
  intent = "signup",
  context,
  href,
  variant,
  size,
  className,
  cta,
  children,
}: AuthButtonProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const triggerRef = useRef<HTMLElement | null>(null);
  const open = () => {
    setHasOpened(true);
    setIsOpen(true);
  };
  const triggerProps = {
    ref: (node: HTMLElement | null) => {
      triggerRef.current = node;
    },
    className,
    "data-cta": cta,
    "aria-haspopup": "dialog",
    "aria-expanded": isOpen,
    onPointerEnter: prefetchAuthDialog,
    onFocus: prefetchAuthDialog,
  } as const;

  return (
    <>
      {href ? (
        <a
          href={href}
          {...triggerProps}
          onClick={(event) => {
            event.preventDefault();
            open();
          }}
        >
          {children}
        </a>
      ) : (
        <Button type="button" variant={variant} size={size} {...triggerProps} onClick={open}>
          {children}
        </Button>
      )}
      {hasOpened && (
        <AuthDialog
          open={isOpen}
          onOpenChange={setIsOpen}
          intent={intent}
          context={context}
          returnFocusRef={triggerRef}
        />
      )}
    </>
  );
};
