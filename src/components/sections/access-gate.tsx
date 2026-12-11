"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { accessibleLabels } from "@/config/accessible-labels";
import { PRIVACY_HREF } from "@/config/navigation";
import { cnpjGateCopy, gateCopy } from "@/config/tender-search";
import { postNetlifyForm } from "@/lib/contact-form";
import { clearGateEmail, lastSearchHref, readGateEmail, saveGateEmail } from "@/lib/search-session";
import {
  buildSigninUrl,
  buildSignupUrl,
  encodeAccessLead,
  validateGateEmail,
} from "@/lib/tender-access";

export interface GateTender {
  id: string;
  object: string;
  agency: string;
}

export interface GateCompany {
  value: string;
  name: string;
}

type GateStatus = "idle" | "sending" | "redirecting" | "success" | "failed" | "offline";

interface AccessGateProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  appUrl: string | null;
  tender?: GateTender;
  cnpj?: GateCompany;
  navigate?: (url: string) => void;
}

const EMAIL_ID = "gate-email";
const HELPER_ID = "gate-email-helper";
const ERROR_ID = "gate-email-error";

const assignLocation = (url: string) => window.location.assign(url);

const PolicyLine = ({ lead }: { lead: string }) => (
  <p className="text-caption text-muted-foreground">
    {lead}{" "}
    <a
      href={PRIVACY_HREF}
      target="_blank"
      rel="noopener"
      className="font-medium text-primary underline underline-offset-4"
    >
      {gateCopy.privacyPolicy}
    </a>
    .
  </p>
);

export const AccessGate = ({
  open,
  onOpenChange,
  appUrl,
  tender,
  cnpj,
  navigate = assignLocation,
}: AccessGateProps) => {
  const [email, setEmail] = useState(readGateEmail);
  const [error, setError] = useState("");
  const [status, setStatus] = useState<GateStatus>("idle");
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [backHref, setBackHref] = useState("/");
  const fieldRef = useRef<HTMLInputElement>(null);
  const successTitleRef = useRef<HTMLHeadingElement>(null);
  const baseCopy = appUrl ? gateCopy.a : gateCopy.b;
  const companyCopy = appUrl ? cnpjGateCopy.a : cnpjGateCopy.b;
  const copy = cnpj ? companyCopy : baseCopy;
  const successCopy = cnpj ? cnpjGateCopy.b : gateCopy.b;
  const isBusy = status === "sending" || status === "redirecting";

  useEffect(() => {
    if (status === "success") {
      setBackHref(lastSearchHref());
      successTitleRef.current?.focus();
    }
  }, [status]);

  const handleOpenChange = (nextOpen: boolean) => {
    if (!isBusy) onOpenChange(nextOpen);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isBusy) return;
    const validationError = validateGateEmail(email);
    setError(validationError ?? "");
    if (validationError) {
      fieldRef.current?.focus();
      return;
    }
    const trimmed = email.trim();
    if (appUrl) {
      setStatus("redirecting");
      navigate(buildSignupUrl(appUrl, tender?.id, trimmed, cnpj?.value));
      return;
    }
    setStatus("sending");
    const isSent = await postNetlifyForm(
      encodeAccessLead({
        email: trimmed,
        tenderId: tender?.id,
        tenderObject: tender?.object,
        cnpj: cnpj?.value,
      })
    );
    if (!isSent) {
      setStatus(navigator.onLine === false ? "offline" : "failed");
      return;
    }
    clearGateEmail();
    setSubmittedEmail(trimmed);
    setStatus("success");
  };

  const submitLabel =
    status === "sending"
      ? gateCopy.b.submitLoading
      : status === "redirecting"
        ? gateCopy.a.submitLoading
        : copy.submit;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        closeLabel={accessibleLabels.close}
        className="sm:max-w-md"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          fieldRef.current?.focus();
        }}
      >
        {status === "success" ? (
          <div data-gate-success className="flex flex-col items-start gap-4">
            <span
              aria-hidden="true"
              data-gate-check
              className="flex size-12 items-center justify-center rounded-full bg-primary-tint text-primary"
            >
              <Check className="size-6" />
            </span>
            <div role="status" className="flex flex-col gap-2">
              <DialogTitle ref={successTitleRef} tabIndex={-1}>
                {successCopy.successTitle}
              </DialogTitle>
              <DialogDescription>{successCopy.successBody(submittedEmail)}</DialogDescription>
            </div>
            <Button asChild variant="outline">
              <a href={backHref}>{gateCopy.b.successCta}</a>
            </Button>
          </div>
        ) : (
          <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
            <DialogHeader>
              <DialogTitle>{copy.title}</DialogTitle>
              <DialogDescription asChild>
                <div className="flex flex-col gap-2">
                  {tender && (
                    <span className="block border-l-2 border-primary pl-3 text-foreground">
                      {gateCopy.recap(tender.object)}
                      {tender.agency && (
                        <span className="block text-caption text-muted-foreground">
                          {tender.agency}
                        </span>
                      )}
                    </span>
                  )}
                  {cnpj && (
                    <span className="block border-l-2 border-primary pl-3 text-foreground">
                      {cnpjGateCopy.recap(cnpj.name)}
                      <span className="block text-caption text-muted-foreground">
                        {cnpjGateCopy.cnpjNote}
                      </span>
                    </span>
                  )}
                  <span className="block">{"next" in copy ? copy.next : copy.sub}</span>
                </div>
              </DialogDescription>
            </DialogHeader>
            <div data-gate-field className="flex flex-col gap-1">
              <label htmlFor={EMAIL_ID} className="text-label-md text-foreground">
                {gateCopy.emailLabel}
              </label>
              <Input
                ref={fieldRef}
                id={EMAIL_ID}
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                readOnly={isBusy}
                onChange={(event) => {
                  setEmail(event.target.value);
                  saveGateEmail(event.target.value);
                }}
                onBlur={() => setError(email.trim() ? (validateGateEmail(email) ?? "") : "")}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${ERROR_ID} ${HELPER_ID}` : HELPER_ID}
                className="h-12"
              />
              {error && (
                <p id={ERROR_ID} className="text-caption text-destructive-text">
                  {error}
                </p>
              )}
              <p id={HELPER_ID} className="text-caption text-muted-foreground">
                {copy.why}
              </p>
            </div>
            {(status === "failed" || status === "offline") && (
              <p role="alert" className="text-body-md text-destructive-text">
                {status === "offline" ? gateCopy.b.offline : gateCopy.b.error}
              </p>
            )}
            <DialogFooter>
              <Button
                type="submit"
                size="lg"
                data-cta="gate-submit"
                aria-disabled={isBusy || undefined}
                className="h-auto min-h-12 w-full py-3 whitespace-normal"
              >
                {submitLabel}
              </Button>
              {appUrl && (
                <a
                  href={buildSigninUrl(appUrl, tender?.id)}
                  className="inline-flex min-h-11 items-center justify-center text-label-md text-primary underline underline-offset-4"
                >
                  {gateCopy.a.hasAccount}
                </a>
              )}
            </DialogFooter>
            <PolicyLine lead={appUrl ? gateCopy.a.termsLead : gateCopy.b.consentLead} />
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};
