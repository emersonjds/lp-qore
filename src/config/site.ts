import { resolveSiteUrl } from "@/lib/site-url";
import { resolveAppUrl } from "@/lib/tender-access";
import type { LegalIdentity } from "@/types";
import { legalIdentity } from "./legal-identity";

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
    "Encontre os editais certos para a sua empresa, entenda cada um com a página citada e não perca nenhum prazo. Teste 7 dias grátis.",
  ogTitle: "Qore: encontre editais abertos em SP",
  ogDescription:
    "Busca grátis nos editais do PNCP. Acompanhe prazos e riscos de habilitação com uma conta.",
  url: resolveSiteUrl(process.env.NEXT_PUBLIC_SITE_URL),
  appUrl: resolveAppUrl(process.env.NEXT_PUBLIC_APP_URL),
  legal: legalIdentity,
};
