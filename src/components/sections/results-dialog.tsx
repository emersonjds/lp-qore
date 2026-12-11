"use client";

import type { ReactNode, RefObject } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

interface ResultsDialogProps {
  title: string;
  titleRef: RefObject<HTMLHeadingElement | null>;
  returnFocusRef: RefObject<HTMLInputElement | null>;
  actions: ReactNode;
  children: ReactNode;
  onClose: () => void;
}

export const ResultsDialog = ({
  title,
  titleRef,
  returnFocusRef,
  actions,
  children,
  onClose,
}: ResultsDialogProps) => (
  <Dialog open onOpenChange={(open) => !open && onClose()}>
    <DialogContent
      showCloseButton={false}
      aria-describedby={undefined}
      data-tone="dark"
      data-layout="dialog"
      className="results-panel inset-0 h-dvh max-h-dvh gap-0 overflow-hidden rounded-none p-0 sm:inset-0 sm:max-w-none sm:translate-x-0 sm:translate-y-0 sm:rounded-none sm:p-0"
      onOpenAutoFocus={(event) => {
        event.preventDefault();
        titleRef.current?.focus();
      }}
      onCloseAutoFocus={(event) => {
        event.preventDefault();
        returnFocusRef.current?.focus();
      }}
    >
      <div className="results-panel-header">
        <DialogTitle ref={titleRef} tabIndex={-1} className="results-panel-title">
          {title}
        </DialogTitle>
        {actions}
      </div>
      {children}
    </DialogContent>
  </Dialog>
);
