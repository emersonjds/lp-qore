import { MapPin } from "lucide-react";
import { Container } from "@/components/layout/container";
import { AppBadge } from "@/components/ui/app-badge";
import { Logo } from "@/components/ui/logo";
import { accessibleLabels } from "@/config/accessible-labels";
import { footerContent } from "@/config/home-content";
import { footerColumns } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { APPLICATION_FORM_FIELDS, APPLICATION_FORM_NAME } from "@/lib/careers";
import { hasFooterLegalLine } from "@/lib/legal";
import { ACCESS_FORM_FIELDS, ACCESS_FORM_NAME } from "@/lib/tender-access";
import { TRIAL_FORM_FIELDS, TRIAL_FORM_NAME } from "@/lib/trial-form";
import type { LegalIdentity } from "@/types";

interface FooterProps {
  year?: number;
  legal?: LegalIdentity;
}

interface DetectionFormProps {
  name: string;
  fields: readonly string[];
}

const DetectionForm = ({ name, fields }: DetectionFormProps) => (
  <form name={name} data-netlify="true" netlify-honeypot="bot-field" hidden>
    {fields.map((field) => (
      <input key={field} name={field} type="hidden" />
    ))}
  </form>
);

export const Footer = ({
  year = new Date().getFullYear(),
  legal = siteConfig.legal,
}: FooterProps) => (
  <footer data-tone="dark" className="hairline-luz bg-ink-950 text-snow-muted">
    <DetectionForm name={ACCESS_FORM_NAME} fields={ACCESS_FORM_FIELDS} />
    <DetectionForm name={TRIAL_FORM_NAME} fields={TRIAL_FORM_FIELDS} />
    <DetectionForm name={APPLICATION_FORM_NAME} fields={APPLICATION_FORM_FIELDS} />
    <Container className="grid gap-12 py-16 md:py-20 lg:grid-cols-12">
      <div className="flex flex-col gap-5 lg:col-span-5">
        <Logo variant="inverse" />
        <p className="max-w-sm text-body-lg text-snow">{footerContent.pitch}</p>
        <p className="inline-flex items-center gap-2 text-label-md">
          <MapPin aria-hidden="true" className="size-4 text-luz" />
          {footerContent.coverage}
        </p>
        <div className="flex flex-wrap gap-3">
          <AppBadge store="appStore" />
          <AppBadge store="googlePlay" />
        </div>
      </div>
      <nav
        aria-label={accessibleLabels.footerNavigation}
        className="grid grid-cols-2 gap-10 lg:col-span-7 lg:pl-10"
      >
        {footerColumns.map((column) => (
          <div key={column.title}>
            <h2 className="font-sans text-label-sm tracking-wider text-snow uppercase">
              {column.title}
            </h2>
            <ul className="mt-4 flex flex-col">
              {column.links.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="inline-flex min-h-11 items-center text-label-md transition-colors hover:text-luz-soft"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </Container>
    <div className="border-t border-ink-line">
      <Container className="flex flex-col gap-3 py-6 text-caption md:flex-row md:items-center md:justify-between">
        <p>
          © {year} {siteConfig.name}. Todos os direitos reservados.
        </p>
        <p className="max-w-xl md:text-right">{footerContent.disclaimer}</p>
        {hasFooterLegalLine(legal) ? (
          <p>
            {legal.companyName} · CNPJ {legal.taxId} · {legal.city}/{legal.state}
          </p>
        ) : null}
      </Container>
    </div>
  </footer>
);
