"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { Check, Eye, EyeOff, XIcon } from "lucide-react";
import { Dialog as DialogPrimitive, Tabs } from "radix-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { accessibleLabels } from "@/config/accessible-labels";
import { authDialogCopy as copy } from "@/config/auth-dialog";
import { plans } from "@/config/plans";
import { siteConfig } from "@/config/site";
import { normalizeCnpj } from "@/lib/cnpj";
import { postNetlifyForm } from "@/lib/contact-form";
import {
  detectIdentifier,
  isCnpjValid,
  isEmailValid,
  isPasswordValid,
  maskCnpj,
  passwordRules,
  passwordStrength,
} from "@/lib/credentials";
import { buildOnboardingUrl, encodeAccessLead } from "@/lib/tender-access";
import { cn } from "@/lib/utils";
import { GoogleMark } from "./google-mark";

export type AuthIntent = "signup" | "signin";

export interface AuthContext {
  company?: { name: string; cnpj: string };
  tenderTitle?: string;
  plan?: string;
}

interface AuthDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  intent: AuthIntent;
  context?: AuthContext;
  appUrl?: string | null;
  navigate?: (url: string) => void;
  returnFocusRef?: RefObject<HTMLElement | null>;
}

type FieldCheck = () => string | undefined;
type FieldErrors = Partial<Record<string, string>>;

const SUBMIT_DELAY_MS = 600;
const COMPOSITION_RULES = ["length", "uppercase", "lowercase", "number", "symbol"] as const;
const STRENGTH_COLORS = ["bg-destructive", "bg-warning", "bg-primary", "bg-primary"] as const;
const FIELD_IDS = {
  name: "auth-name",
  email: "auth-email",
  cnpj: "auth-cnpj",
  password: "auth-password",
  confirmation: "auth-password-confirmation",
  identifier: "auth-identifier",
  signinPassword: "auth-signin-password",
} as const;

const assignLocation = (url: string) => window.location.assign(url);

const isDialogHistoryEntry = (state: unknown): boolean =>
  typeof state === "object" && state !== null && "authDialog" in state;

const runChecks = (checks: Record<string, FieldCheck>): FieldErrors =>
  Object.fromEntries(Object.entries(checks).map(([id, check]) => [id, check()]));

const originOf = (context: AuthContext | undefined): string => {
  if (context?.company) return "cnpj";
  if (context?.tenderTitle) return "edital";
  return context?.plan ? "plano" : "site";
};

interface FieldProps extends ComponentProps<typeof Input> {
  id: string;
  label: ReactNode;
  error?: string;
  trailing?: ReactNode;
  children?: ReactNode;
}

const Field = ({ id, label, error, trailing, children, className, ...inputProps }: FieldProps) => (
  <div className="flex flex-col gap-2">
    <label htmlFor={id} className="flex items-center gap-2 text-label-md text-foreground">
      {label}
    </label>
    <div className="relative">
      <Input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onFocus={(event) => event.currentTarget.scrollIntoView?.({ block: "nearest" })}
        className={cn("h-12 text-base", trailing && "pr-12", className)}
        {...inputProps}
      />
      {trailing}
    </div>
    {error && (
      <p id={`${id}-error`} className="text-caption text-destructive-text">
        {error}
      </p>
    )}
    {children}
  </div>
);

export const AuthDialog = ({
  open,
  onOpenChange,
  intent,
  context,
  appUrl = siteConfig.appUrl,
  navigate = assignLocation,
  returnFocusRef,
}: AuthDialogProps) => {
  const [tab, setTab] = useState<AuthIntent>(intent);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [cnpj, setCnpj] = useState(context?.company ? maskCnpj(context.company.cnpj) : "");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [signinPassword, setSigninPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [signinView, setSigninView] = useState<"form" | "forgot" | "sent">("form");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [alertMessage, setAlertMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success">("idle");
  const timerRef = useRef<number | undefined>(undefined);
  const closeRef = useRef<() => void>(() => undefined);
  const isLoading = status === "loading";

  const resetTransient = () => {
    setPassword("");
    setConfirmation("");
    setSigninPassword("");
    setErrors({});
    setAlertMessage("");
    setSigninView("form");
  };

  const close = () => {
    window.clearTimeout(timerRef.current);
    setStatus("idle");
    resetTransient();
    onOpenChange(false);
  };

  useEffect(() => {
    closeRef.current = close;
  });

  useEffect(() => {
    if (!open) return;
    window.history.pushState({ authDialog: true }, "");
    const handleBack = () => closeRef.current();
    window.addEventListener("popstate", handleBack);
    return () => {
      window.removeEventListener("popstate", handleBack);
      if (isDialogHistoryEntry(window.history.state)) window.history.back();
    };
  }, [open]);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const signupChecks: Record<string, FieldCheck> = {
    [FIELD_IDS.name]: () => (name.trim() ? undefined : copy.errors.name),
    [FIELD_IDS.email]: () => (isEmailValid(email) ? undefined : copy.errors.email),
    [FIELD_IDS.cnpj]: () =>
      (context?.company || cnpj.trim()) && !isCnpjValid(normalizeCnpj(cnpj))
        ? copy.errors.cnpj
        : undefined,
    [FIELD_IDS.password]: () =>
      isPasswordValid(password, email) ? undefined : copy.errors.password,
    [FIELD_IDS.confirmation]: () =>
      confirmation && confirmation === password ? undefined : copy.errors.passwordConfirmation,
  };

  const identifierCheck: FieldCheck = () => {
    if (!identifier.trim()) return copy.errors.identifier;
    const parsed = detectIdentifier(identifier);
    if (parsed.kind === "email") return isEmailValid(parsed.value) ? undefined : copy.errors.email;
    return isCnpjValid(parsed.value) ? undefined : copy.errors.cnpj;
  };

  const signinChecks: Record<string, FieldCheck> = {
    [FIELD_IDS.identifier]: identifierCheck,
    [FIELD_IDS.signinPassword]: () => (signinPassword ? undefined : copy.errors.passwordRequired),
  };

  const hasErrors = (checks: Record<string, FieldCheck>): boolean => {
    const nextErrors = runChecks(checks);
    const firstInvalid = Object.keys(checks).find((id) => nextErrors[id]);
    setErrors(nextErrors);
    setAlertMessage(firstInvalid ? (nextErrors[firstInvalid] ?? "") : "");
    if (firstInvalid) document.getElementById(firstInvalid)?.focus();
    return Boolean(firstInvalid);
  };

  const checkOnBlur = (checks: Record<string, FieldCheck>, id: string, value: string) => () =>
    setErrors((current) => ({ ...current, [id]: value ? checks[id]() : undefined }));

  const finish = (url: string) => {
    setStatus("loading");
    timerRef.current = window.setTimeout(() => {
      if (appUrl) {
        navigate(url);
        return;
      }
      setStatus("success");
    }, SUBMIT_DELAY_MS);
  };

  const submitSignup = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isLoading || hasErrors(signupChecks)) return;
    const cnpjDigits = normalizeCnpj(cnpj);
    const plan = context?.plan ?? "";
    void postNetlifyForm(
      encodeAccessLead({ name, email, cnpj: cnpjDigits, plan, origin: originOf(context) })
    ).catch(() => false);
    finish(appUrl ? buildOnboardingUrl(appUrl, cnpjDigits, plan) : "");
  };

  const submitSignin = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isLoading || hasErrors(signinChecks)) return;
    finish(`${appUrl}/`);
  };

  const submitForgot = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (
      hasErrors({
        [FIELD_IDS.identifier]: () => (identifier.trim() ? undefined : copy.errors.identifier),
      })
    )
      return;
    setSigninView("sent");
  };

  const continueWithGoogle = () => {
    if (!isLoading) finish(`${appUrl}/`);
  };

  const changeTab = (value: string) => {
    const nextTab: AuthIntent = value === "signin" ? "signin" : "signup";
    if (nextTab === "signin" && !identifier) setIdentifier(email || cnpj);
    if (nextTab === "signup" && !email && identifier.includes("@")) setEmail(identifier);
    resetTransient();
    setTab(nextTab);
  };

  const changeIdentifier = (value: string) =>
    setIdentifier(/^\d/.test(value) && !value.includes("@") ? maskCnpj(value) : value);

  const visibilityToggle = (
    <button
      type="button"
      onClick={() => setIsPasswordVisible((isVisible) => !isVisible)}
      aria-label={isPasswordVisible ? accessibleLabels.hidePassword : accessibleLabels.showPassword}
      className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
    >
      {isPasswordVisible ? (
        <EyeOff aria-hidden="true" className="size-5" />
      ) : (
        <Eye aria-hidden="true" className="size-5" />
      )}
    </button>
  );

  const passwordType = isPasswordVisible ? "text" : "password";
  const rules = passwordRules(password, email);
  const strength = passwordStrength(password, email);
  const isMismatch = confirmation.length > 0 && confirmation !== password;
  const isMatch = confirmation.length > 0 && confirmation === password;

  const footer = (label: string, children?: ReactNode) => (
    <div className="sticky bottom-0 mt-auto flex flex-col gap-3 border-t border-border bg-background px-5 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))] sm:px-6 sm:pb-6">
      {alertMessage && (
        <p role="alert" className="text-body-md text-destructive-text">
          {alertMessage}
        </p>
      )}
      <Button type="submit" size="lg" disabled={isLoading} className="h-12 w-full">
        {label}
      </Button>
      {children}
    </div>
  );

  const googleBlock = (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={continueWithGoogle}
        disabled={isLoading}
        className="h-12 w-full gap-3 border-[#747775] bg-white text-base text-[#1F1F1F] hover:bg-[#F8F9FA]"
      >
        <GoogleMark />
        {copy.google}
      </Button>
      <div className="flex items-center gap-3 text-caption text-muted-foreground">
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
        {copy.divider}
        <span aria-hidden="true" className="h-px flex-1 bg-border" />
      </div>
    </>
  );

  const scrollArea = "flex flex-col gap-4 px-5 py-4 sm:px-6";
  const formClass = "flex min-h-0 flex-1 flex-col overflow-y-auto";

  const contextBlock = context?.company ? (
    <p className="flex flex-col border-l-2 border-primary pl-3">
      <span className="text-label-md text-foreground">{context.company.name}</span>
      <span className="text-caption text-muted-foreground tabular-nums">
        {maskCnpj(context.company.cnpj)}
      </span>
    </p>
  ) : context?.tenderTitle ? (
    <p className="line-clamp-2 border-l-2 border-primary pl-3 text-label-md text-foreground">
      {context.tenderTitle}
    </p>
  ) : context?.plan ? (
    <p className="border-l-2 border-primary pl-3 text-label-md text-foreground">
      {copy.planPrefix} {plans.find((plan) => plan.id === context.plan)?.name ?? context.plan}
    </p>
  ) : null;

  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(isOpen) => (isOpen ? onOpenChange(true) : close())}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-ink-950/70 backdrop-blur-sm" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          onCloseAutoFocus={(event) => {
            if (!returnFocusRef?.current) return;
            event.preventDefault();
            returnFocusRef.current.focus();
          }}
          className="fixed inset-0 z-50 flex h-dvh flex-col bg-background shadow-lg outline-none sm:inset-auto sm:top-1/2 sm:left-1/2 sm:h-auto sm:max-h-[90dvh] sm:w-[calc(100%-2rem)] sm:max-w-[440px] sm:-translate-x-1/2 sm:-translate-y-1/2"
        >
          <DialogPrimitive.Close className="absolute top-3 right-3 z-10 inline-flex size-11 items-center justify-center text-muted-foreground hover:bg-accent hover:text-foreground">
            <XIcon aria-hidden="true" className="size-5" />
            <span className="sr-only">{accessibleLabels.close}</span>
          </DialogPrimitive.Close>
          {status === "success" ? (
            <div className="flex flex-1 flex-col items-start justify-center gap-4 px-5 py-8 sm:px-6">
              <span
                aria-hidden="true"
                className="flex size-12 items-center justify-center rounded-full bg-primary-tint text-primary"
              >
                <Check className="size-6" />
              </span>
              <DialogPrimitive.Title className="text-headline-sm text-foreground">
                {tab === "signup" ? copy.success.signup.title : copy.success.signin.title}
              </DialogPrimitive.Title>
              {tab === "signup" && (
                <>
                  <p className="text-body-md text-muted-foreground">{copy.success.signup.body}</p>
                  <Button type="button" variant="outline" onClick={close}>
                    {copy.success.signup.back}
                  </Button>
                </>
              )}
            </div>
          ) : (
            <>
              <div className="flex flex-col gap-3 px-5 pt-5 pr-16 sm:px-6 sm:pt-6 sm:pr-16">
                {contextBlock}
                <DialogPrimitive.Title className="text-title-md text-foreground">
                  {copy.benefit}
                </DialogPrimitive.Title>
              </div>
              <Tabs.Root
                value={tab}
                onValueChange={changeTab}
                className="flex min-h-0 flex-1 flex-col"
              >
                <Tabs.List
                  aria-label={accessibleLabels.authOptions}
                  className="mx-5 mt-4 grid grid-cols-2 border-b border-border sm:mx-6"
                >
                  {(["signup", "signin"] as const).map((value) => (
                    <Tabs.Trigger
                      key={value}
                      value={value}
                      disabled={isLoading}
                      className="min-h-11 text-label-md text-muted-foreground data-[state=active]:text-foreground data-[state=active]:shadow-[inset_0_-2px_0_var(--color-primary)]"
                    >
                      {copy.tabs[value]}
                    </Tabs.Trigger>
                  ))}
                </Tabs.List>
                <Tabs.Content value="signup" asChild>
                  <form noValidate onSubmit={submitSignup} className={formClass}>
                    <div className={scrollArea}>
                      {googleBlock}
                      <Field
                        id={FIELD_IDS.name}
                        label={copy.labels.name}
                        autoComplete="name"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        onBlur={checkOnBlur(signupChecks, FIELD_IDS.name, name)}
                        error={errors[FIELD_IDS.name]}
                      />
                      <Field
                        id={FIELD_IDS.email}
                        label={copy.labels.email}
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        onBlur={checkOnBlur(signupChecks, FIELD_IDS.email, email)}
                        error={errors[FIELD_IDS.email]}
                      />
                      <Field
                        id={FIELD_IDS.cnpj}
                        label={copy.labels.cnpj}
                        autoComplete="organization"
                        value={cnpj}
                        onChange={(event) => setCnpj(maskCnpj(event.target.value))}
                        onBlur={checkOnBlur(signupChecks, FIELD_IDS.cnpj, cnpj)}
                        error={errors[FIELD_IDS.cnpj]}
                      />
                      <Field
                        id={FIELD_IDS.password}
                        label={copy.labels.password}
                        type={passwordType}
                        autoComplete="new-password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        onBlur={checkOnBlur(signupChecks, FIELD_IDS.password, password)}
                        error={errors[FIELD_IDS.password]}
                        trailing={visibilityToggle}
                      >
                        <div className="flex items-center gap-3">
                          <div aria-hidden="true" className="grid flex-1 grid-cols-4 gap-1">
                            {[1, 2, 3, 4].map((step) => (
                              <span
                                key={step}
                                className={cn(
                                  "h-1",
                                  step <= strength ? STRENGTH_COLORS[strength - 1] : "bg-border"
                                )}
                              />
                            ))}
                          </div>
                          {strength > 0 && (
                            <p className="text-caption text-muted-foreground">
                              <span className="sr-only">{accessibleLabels.passwordStrength}: </span>
                              <span>{copy.strength[strength - 1]}</span>
                            </p>
                          )}
                        </div>
                        <ul aria-live="polite" className="grid gap-1 sm:grid-cols-2">
                          {COMPOSITION_RULES.map((rule) => (
                            <li
                              key={rule}
                              data-met={rules[rule]}
                              className={cn(
                                "flex items-center gap-2 text-caption",
                                rules[rule] ? "text-foreground" : "text-muted-foreground"
                              )}
                            >
                              <Check
                                aria-hidden="true"
                                className={cn(
                                  "size-4 shrink-0",
                                  rules[rule] ? "text-primary" : "opacity-30"
                                )}
                              />
                              <span className="sr-only">
                                {rules[rule]
                                  ? accessibleLabels.ruleMet
                                  : accessibleLabels.rulePending}
                                :{" "}
                              </span>
                              {copy.rules[rule]}
                            </li>
                          ))}
                        </ul>
                      </Field>
                      <Field
                        id={FIELD_IDS.confirmation}
                        label={
                          <>
                            {copy.labels.passwordConfirmation}
                            {isMatch && (
                              <Check aria-hidden="true" className="size-4 text-primary" />
                            )}
                          </>
                        }
                        type={passwordType}
                        autoComplete="new-password"
                        value={confirmation}
                        onChange={(event) => setConfirmation(event.target.value)}
                        error={
                          errors[FIELD_IDS.confirmation] ??
                          (isMismatch ? copy.errors.passwordConfirmation : undefined)
                        }
                        trailing={visibilityToggle}
                      />
                    </div>
                    {footer(
                      isLoading ? copy.submit.signup.loading : copy.submit.signup.idle,
                      <p className="text-caption text-muted-foreground">
                        {copy.legal.lead}{" "}
                        <a
                          href={copy.legal.href}
                          className="font-medium text-primary underline underline-offset-4"
                        >
                          {copy.legal.terms}
                        </a>{" "}
                        {copy.legal.connector}{" "}
                        <a
                          href={copy.legal.href}
                          className="font-medium text-primary underline underline-offset-4"
                        >
                          {copy.legal.privacy}
                        </a>
                        .
                      </p>
                    )}
                  </form>
                </Tabs.Content>
                <Tabs.Content value="signin" asChild>
                  {signinView === "form" ? (
                    <form noValidate onSubmit={submitSignin} className={formClass}>
                      <div className={scrollArea}>
                        {googleBlock}
                        <Field
                          id={FIELD_IDS.identifier}
                          label={copy.labels.identifier}
                          autoComplete="username"
                          value={identifier}
                          onChange={(event) => changeIdentifier(event.target.value)}
                          onBlur={checkOnBlur(signinChecks, FIELD_IDS.identifier, identifier)}
                          error={errors[FIELD_IDS.identifier]}
                        />
                        <Field
                          id={FIELD_IDS.signinPassword}
                          label={copy.labels.password}
                          type={passwordType}
                          autoComplete="current-password"
                          value={signinPassword}
                          onChange={(event) => setSigninPassword(event.target.value)}
                          error={errors[FIELD_IDS.signinPassword]}
                          trailing={visibilityToggle}
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setErrors({});
                            setAlertMessage("");
                            setSigninView("forgot");
                          }}
                          className="inline-flex min-h-11 items-center self-start text-label-md text-primary underline underline-offset-4"
                        >
                          {copy.forgotPassword.link}
                        </button>
                      </div>
                      {footer(isLoading ? copy.submit.signin.loading : copy.submit.signin.idle)}
                    </form>
                  ) : (
                    <form noValidate onSubmit={submitForgot} className={formClass}>
                      <div className={scrollArea}>
                        {signinView === "sent" ? (
                          <p role="status" className="text-body-md text-foreground">
                            {copy.forgotPassword.sent}
                          </p>
                        ) : (
                          <Field
                            id={FIELD_IDS.identifier}
                            label={copy.labels.identifier}
                            autoComplete="username"
                            value={identifier}
                            onChange={(event) => changeIdentifier(event.target.value)}
                            error={errors[FIELD_IDS.identifier]}
                          />
                        )}
                      </div>
                      {signinView === "forgot" && footer(copy.forgotPassword.submit)}
                    </form>
                  )}
                </Tabs.Content>
              </Tabs.Root>
            </>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};
