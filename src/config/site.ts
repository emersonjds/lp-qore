import { resolveSiteUrl } from "@/lib/site-url";
import { resolveAppUrl } from "@/lib/tender-access";
import type { LegalIdentity } from "@/types";

interface SiteConfig {
  name: string;
  slogan: string;
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  url: string;
  appUrl: string | null;
  legal: LegalIdentity;
}

export const siteConfig: SiteConfig = {
  name: "Qore",
  slogan: "Editais abertos em SP, em um só lugar.",
  title: "Qore | Editais abertos em SP, direto do PNCP",
  description:
    "Busque editais abertos em SP publicados no PNCP, sem cadastro. Escolha um e acompanhe prazos e riscos de habilitação na Qore.",
  ogTitle: "Qore: encontre editais abertos em SP",
  ogDescription:
    "Busca grátis nos editais do PNCP. Acompanhe prazos e riscos de habilitação com uma conta.",
  url: resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),
  appUrl: resolveAppUrl(process.env.NEXT_PUBLIC_APP_URL),
  legal: {
    companyName: "",
    taxId: "",
    city: "",
    state: "",
    contactEmail: "",
    dataProtectionOfficer: "",
  },
};
