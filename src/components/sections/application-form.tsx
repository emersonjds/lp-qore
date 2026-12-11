"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { careersContent } from "@/config/careers";
import {
  APPLICATION_FORM_NAME,
  firstInvalidApplicationField,
  submitApplication,
  validateApplication,
  type ApplicationErrors,
  type ApplicationValues,
} from "@/lib/careers";
import { formatBrazilianPhone } from "@/lib/phone";
import { FieldShell } from "./contact-form";

type TextField = "name" | "email" | "linkedin" | "phone" | "message";
type FormStatus = "idle" | "submitting" | "success" | "error";

interface ApplicationFormProps {
  vaga: string;
}

const { form: copy } = careersContent;

export const ApplicationForm = ({ vaga }: ApplicationFormProps) => {
  const emptyValues: ApplicationValues = {
    name: "",
    email: "",
    linkedin: "",
    phone: "",
    vaga,
    message: "",
  };
  const [values, setValues] = useState<ApplicationValues>(emptyValues);
  const [errors, setErrors] = useState<ApplicationErrors>({});
  const [status, setStatus] = useState<FormStatus>("idle");
  const [feedback, setFeedback] = useState("");
  const [isEnhanced, setIsEnhanced] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => setIsEnhanced(true), []);

  const setTextField = (field: TextField, value: string) =>
    setValues((current) => ({
      ...current,
      [field]: field === "phone" ? formatBrazilianPhone(value) : value,
    }));

  const describedBy = (field: keyof ApplicationErrors, id: string) =>
    errors[field] ? `${id}-error` : undefined;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const validationErrors = validateApplication(values);
    setErrors(validationErrors);
    const invalidField = firstInvalidApplicationField(validationErrors);
    if (invalidField) {
      setStatus("idle");
      setFeedback(copy.reviewFields);
      formRef.current?.querySelector<HTMLElement>(`[name="${invalidField}"]`)?.focus();
      return;
    }

    setStatus("submitting");
    setFeedback(copy.sending);
    const result = await submitApplication(values);
    if (result.status === "error") {
      setStatus("error");
      setFeedback(result.message);
      return;
    }
    setStatus("success");
    setFeedback(copy.success);
    setValues(emptyValues);
  };

  return (
    <form
      ref={formRef}
      name={APPLICATION_FORM_NAME}
      method="POST"
      data-netlify="true"
      netlify-honeypot="bot-field"
      noValidate={isEnhanced}
      onSubmit={handleSubmit}
      className="flex flex-col gap-4"
    >
      <input type="hidden" name="form-name" value={APPLICATION_FORM_NAME} />
      <input type="hidden" name="vaga" value={vaga} />
      <p className="hidden">
        <label>
          {copy.honeypotLabel}
          <input name="bot-field" tabIndex={-1} autoComplete="off" />
        </label>
      </p>

      <FieldShell id="application-name" label={copy.labels.name} isRequired error={errors.name}>
        <Input
          id="application-name"
          name="name"
          autoComplete="name"
          required
          value={values.name}
          onChange={(event) => setTextField("name", event.target.value)}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={describedBy("name", "application-name")}
        />
      </FieldShell>
      <FieldShell id="application-email" label={copy.labels.email} isRequired error={errors.email}>
        <Input
          id="application-email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={values.email}
          onChange={(event) => setTextField("email", event.target.value)}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={describedBy("email", "application-email")}
        />
      </FieldShell>
      <FieldShell
        id="application-linkedin"
        label={copy.labels.linkedin}
        isRequired
        error={errors.linkedin}
      >
        <Input
          id="application-linkedin"
          name="linkedin"
          inputMode="url"
          autoComplete="url"
          placeholder={copy.linkedinPlaceholder}
          required
          value={values.linkedin}
          onChange={(event) => setTextField("linkedin", event.target.value)}
          aria-invalid={Boolean(errors.linkedin)}
          aria-describedby={describedBy("linkedin", "application-linkedin")}
        />
      </FieldShell>
      <FieldShell
        id="application-phone"
        label={copy.labels.phone}
        isRequired={false}
        error={errors.phone}
      >
        <Input
          id="application-phone"
          name="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder={copy.phonePlaceholder}
          value={values.phone}
          onChange={(event) => setTextField("phone", event.target.value)}
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={describedBy("phone", "application-phone")}
        />
      </FieldShell>
      <FieldShell id="application-message" label={copy.labels.message} isRequired={false}>
        <textarea
          id="application-message"
          name="message"
          rows={4}
          placeholder={copy.messagePlaceholder}
          value={values.message}
          onChange={(event) => setTextField("message", event.target.value)}
          className="min-h-28 w-full rounded-md border border-input bg-card px-3.5 py-2.5 text-base text-foreground shadow-sm outline-none focus-visible:border-primary"
        />
      </FieldShell>

      <p className="text-caption text-muted-foreground">
        {copy.privacyLead}{" "}
        <a href="/privacidade/" className="font-medium text-primary underline underline-offset-4">
          {copy.privacyPolicyLabel}
        </a>
        .
      </p>
      <Button
        type="submit"
        size="lg"
        className="h-auto min-h-12 w-full py-3 whitespace-normal"
        disabled={status === "submitting"}
      >
        {copy.submit}
      </Button>
      <p role="status" aria-live="polite" className="min-h-6 text-body-md text-foreground">
        {feedback}
      </p>
    </form>
  );
};
