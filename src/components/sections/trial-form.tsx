"use client";

import { ChevronDown } from "lucide-react";
import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { companySizes, contactFormCopy, monthlyTenderRanges } from "@/config/contact-form";
import { trialContent } from "@/config/home-content";
import { PRIVACY_HREF } from "@/config/navigation";
import { trialFormCopy } from "@/config/trial-form";
import { formatBrazilianPhone } from "@/lib/phone";
import { lastSearchHref } from "@/lib/search-session";
import {
  EMPTY_TRIAL_VALUES,
  TRIAL_FORM_NAME,
  clearTrialDraft,
  firstInvalidTrialField,
  readTrialDraft,
  saveTrialDraft,
  submitTrial,
  validateTrialForm,
  type TrialFieldName,
  type TrialFormErrors,
  type TrialFormValues,
  type TrialPlan,
  type TrialSource,
} from "@/lib/trial-form";

type TextField = Exclude<TrialFieldName, "consent">;
type TrialStatus = "idle" | "submitting" | "success" | "error";

const helpers: Partial<Record<TrialFieldName, string>> = trialFormCopy.helpers;

interface TrialFormProps {
  source: TrialSource;
  plan?: TrialPlan;
  onClose?: () => void;
  nameRef?: RefObject<HTMLInputElement | null>;
}

const CONTROL_CLASS =
  "h-11 w-full rounded-md border border-input bg-card px-3.5 text-base text-foreground shadow-sm outline-none focus-visible:border-primary aria-invalid:border-destructive";

interface FieldProps {
  id: string;
  field: TextField;
  error?: string;
  children: ReactNode;
}

const Field = ({ id, field, error, children }: FieldProps) => (
  <div className="flex flex-col gap-1">
    <label htmlFor={id} className="text-label-md text-foreground">
      {trialFormCopy.labels[field]}
      {field === "phone" ? (
        <span className="text-muted-foreground">{contactFormCopy.optionalSuffix}</span>
      ) : (
        <span aria-hidden="true" className="text-destructive-text">
          {" "}
          *
        </span>
      )}
    </label>
    {children}
    {error && (
      <p id={`${id}-error`} className="text-caption text-destructive-text">
        {error}
      </p>
    )}
    {helpers[field] && (
      <p id={`${id}-helper`} className="text-caption text-muted-foreground">
        {helpers[field]}
      </p>
    )}
  </div>
);

export const TrialForm = ({ source, plan = "nao-informado", onClose, nameRef }: TrialFormProps) => {
  const baseId = useId();
  const [values, setValues] = useState<TrialFormValues>(EMPTY_TRIAL_VALUES);
  const [errors, setErrors] = useState<TrialFormErrors>({});
  const [status, setStatus] = useState<TrialStatus>("idle");
  const [summary, setSummary] = useState("");
  const [isEnhanced, setIsEnhanced] = useState(false);
  const [backHref, setBackHref] = useState("/");
  const honeypotRef = useRef<HTMLInputElement>(null);
  const successRef = useRef<HTMLHeadingElement>(null);
  const isSubmitting = status === "submitting";

  useEffect(() => {
    setIsEnhanced(true);
    setValues(readTrialDraft());
  }, []);

  useEffect(() => {
    if (status !== "success") return;
    setBackHref(lastSearchHref());
    successRef.current?.focus();
  }, [status]);

  const fieldId = (field: TrialFieldName) => `${baseId}-${field}`;

  const update = (next: TrialFormValues) => {
    setValues(next);
    saveTrialDraft(next);
  };

  const setField = (field: TextField, value: string) =>
    update({ ...values, [field]: field === "phone" ? formatBrazilianPhone(value) : value });

  const validateOnBlur = (field: TrialFieldName) =>
    setErrors((current) => ({ ...current, [field]: validateTrialForm(values)[field] }));

  const controlProps = (field: TextField) => ({
    id: fieldId(field),
    name: field,
    value: values[field],
    onBlur: () => validateOnBlur(field),
    "aria-invalid": Boolean(errors[field]),
    "aria-describedby": [
      errors[field] && `${fieldId(field)}-error`,
      helpers[field] && `${fieldId(field)}-helper`,
    ]
      .filter(Boolean)
      .join(" "),
  });

  const renderSelect = (field: "companySize" | "monthlyTenders", options: readonly string[]) => (
    <Field id={fieldId(field)} field={field} error={errors[field]}>
      <div className="relative">
        <select
          {...controlProps(field)}
          required
          onChange={(event) => setField(field, event.target.value)}
          className={`${CONTROL_CLASS} appearance-none pr-10`}
        >
          <option value="" disabled>
            {contactFormCopy.selectPlaceholder}
          </option>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground"
        />
      </div>
    </Field>
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;
    const validationErrors = validateTrialForm(values);
    setErrors(validationErrors);
    const invalidField = firstInvalidTrialField(validationErrors);
    if (invalidField) {
      setSummary(contactFormCopy.reviewFields);
      document.getElementById(fieldId(invalidField))?.focus();
      return;
    }
    setSummary("");
    if (honeypotRef.current?.value) {
      setStatus("success");
      return;
    }
    setStatus("submitting");
    const isSent = await submitTrial(values, { plan, source });
    if (!isSent) {
      setStatus("error");
      return;
    }
    clearTrialDraft();
    setValues(EMPTY_TRIAL_VALUES);
    setStatus("success");
  };

  if (status === "success")
    return (
      <div role="status" className="flex flex-col items-start gap-3">
        <h3 ref={successRef} tabIndex={-1} className="text-headline-sm text-foreground">
          {trialFormCopy.success.title}
        </h3>
        <p className="text-body-md text-muted-foreground">{trialFormCopy.success.body}</p>
        <div className="flex flex-wrap items-center gap-3">
          {onClose && (
            <Button type="button" variant="outline" onClick={onClose}>
              {trialFormCopy.success.close}
            </Button>
          )}
          <a
            href={backHref}
            className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4"
          >
            {trialFormCopy.success.back}
          </a>
        </div>
      </div>
    );

  return (
    <form
      name={TRIAL_FORM_NAME}
      method="POST"
      noValidate={isEnhanced}
      onSubmit={handleSubmit}
      className="flex flex-col gap-4"
    >
      <input type="hidden" name="form-name" value={TRIAL_FORM_NAME} />
      <input type="hidden" name="plan" value={plan} />
      <input type="hidden" name="source" value={source} />
      <p className="hidden">
        <label>
          {contactFormCopy.honeypotLabel}
          <input ref={honeypotRef} name="bot-field" tabIndex={-1} autoComplete="off" />
        </label>
      </p>
      <Field id={fieldId("name")} field="name" error={errors.name}>
        <Input
          {...controlProps("name")}
          ref={nameRef}
          type="text"
          autoComplete="name"
          placeholder={trialFormCopy.placeholders.name}
          required
          onChange={(event) => setField("name", event.target.value)}
        />
      </Field>
      <Field id={fieldId("email")} field="email" error={errors.email}>
        <Input
          {...controlProps("email")}
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder={trialFormCopy.placeholders.email}
          required
          onChange={(event) => setField("email", event.target.value)}
        />
      </Field>
      <Field id={fieldId("phone")} field="phone" error={errors.phone}>
        <Input
          {...controlProps("phone")}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder={contactFormCopy.phonePlaceholder}
          onChange={(event) => setField("phone", event.target.value)}
        />
      </Field>
      <Field id={fieldId("company")} field="company" error={errors.company}>
        <Input
          {...controlProps("company")}
          type="text"
          autoComplete="organization"
          placeholder={trialFormCopy.placeholders.company}
          required
          onChange={(event) => setField("company", event.target.value)}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        {renderSelect("companySize", companySizes)}
        {renderSelect("monthlyTenders", monthlyTenderRanges)}
      </div>
      <div className="flex flex-col gap-1">
        <div className="flex items-start gap-3">
          <input
            id={fieldId("consent")}
            name="consent"
            type="checkbox"
            value="sim"
            required
            checked={values.consent}
            onChange={(event) => setValues({ ...values, consent: event.target.checked })}
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? `${fieldId("consent")}-error` : undefined}
            className="mt-0.5 size-6 shrink-0 accent-primary"
          />
          <label htmlFor={fieldId("consent")} className="text-body-md text-foreground">
            {trialFormCopy.consentLead}{" "}
            <a
              href={PRIVACY_HREF}
              target="_blank"
              rel="noopener"
              className="font-medium text-primary underline underline-offset-4"
            >
              {contactFormCopy.privacyPolicyLabel}
            </a>
            .
          </label>
        </div>
        {errors.consent && (
          <p id={`${fieldId("consent")}-error`} className="text-caption text-destructive-text">
            {errors.consent}
          </p>
        )}
      </div>
      {status === "error" && (
        <p role="alert" className="text-body-md text-destructive-text">
          {trialFormCopy.failure}
        </p>
      )}
      <Button
        type="submit"
        size="lg"
        data-cta="trial-submit"
        disabled={isSubmitting}
        aria-busy={isSubmitting || undefined}
        className="h-auto min-h-12 w-full py-3 whitespace-normal"
      >
        {isSubmitting ? trialFormCopy.submit.submitting : trialFormCopy.submit.idle}
      </Button>
      <p className="text-caption text-muted-foreground">{trialContent.terms}</p>
      <p aria-live="polite" className="text-body-md text-foreground empty:hidden">
        {summary}
      </p>
    </form>
  );
};
