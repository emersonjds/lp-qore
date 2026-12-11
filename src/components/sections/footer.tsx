import { Container } from "@/components/layout/container";
import { Logo } from "@/components/ui/logo";
import { accessibleLabels } from "@/config/accessible-labels";
import { footerContent } from "@/config/home-content";
import { footerNavigation } from "@/config/navigation";
import { siteConfig } from "@/config/site";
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
  <footer className="bg-surface-low">
    <DetectionForm name={ACCESS_FORM_NAME} fields={ACCESS_FORM_FIELDS} />
    <DetectionForm name={TRIAL_FORM_NAME} fields={TRIAL_FORM_FIELDS} />
    <Container className="flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Logo />
          <p className="text-body-md text-foreground">{footerContent.slogan}</p>
        </div>
        <p className="text-caption text-muted-foreground">{footerContent.coverage}</p>
        <p className="text-caption text-muted-foreground">{footerContent.disclaimer}</p>
        <p className="text-caption text-muted-foreground">
          © {year} {siteConfig.name}. Todos os direitos reservados.
        </p>
        {hasFooterLegalLine(legal) ? (
          <p className="text-caption text-muted-foreground">
            {legal.companyName} · CNPJ {legal.taxId} · {legal.city}/{legal.state}
          </p>
        ) : null}
      </div>
      <nav aria-label={accessibleLabels.footerNavigation}>
        <ul className="flex flex-wrap gap-x-2 gap-y-1">
          {footerNavigation.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="inline-flex min-h-11 items-center rounded-md px-2 text-label-md text-muted-foreground hover:text-foreground"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </Container>
  </footer>
);
