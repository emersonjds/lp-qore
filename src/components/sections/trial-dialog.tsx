"use client";

import { useRef, type RefObject } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { accessibleLabels } from "@/config/accessible-labels";
import { trialFormCopy } from "@/config/trial-form";
import type { TrialPlan, TrialSource } from "@/lib/trial-form";
import { TrialForm } from "./trial-form";

interface TrialDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  source: TrialSource;
  plan?: TrialPlan;
  returnFocusRef: RefObject<HTMLButtonElement | null>;
}

export const TrialDialog = ({
  open,
  onOpenChange,
  source,
  plan,
  returnFocusRef,
}: TrialDialogProps) => {
  const nameRef = useRef<HTMLInputElement>(null);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        closeLabel={accessibleLabels.close}
        className="max-h-[100dvh] sm:max-h-[90dvh] sm:max-w-lg"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          nameRef.current?.focus();
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          returnFocusRef.current?.focus();
        }}
      >
        <DialogHeader>
          <DialogTitle>{trialFormCopy.dialog.title}</DialogTitle>
          <DialogDescription>{trialFormCopy.dialog.description}</DialogDescription>
        </DialogHeader>
        <TrialForm
          source={source}
          plan={plan}
          nameRef={nameRef}
          onClose={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
};
