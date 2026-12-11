import { aboutContent } from "@/config/about";
import { coverageContent } from "@/config/coverage";
import { faqItems } from "@/config/faq";
import { featureTabs } from "@/config/features";
import {
  endCtaContent,
  footerContent,
  heroContent,
  howItWorksContent,
  trialContent,
} from "@/config/home-content";
import { marketContent, marketStats } from "@/config/market-data";
import { CONTACT_HREF, PRIVACY_HREF, SEARCH_FIELD_ID } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { absoluteUrl } from "@/lib/site-url";

const section = (title: string, lines: readonly string[]): string[] => [
  `## ${title}`,
  "",
  ...lines,
  "",
];

const overview = (siteUrl: string): string[] => [
  `# ${siteConfig.name}`,
  "",
  `> ${siteConfig.description}`,
  "",
  heroContent.subtitle,
  "",
  ...section("Para quem é", [`${aboutContent.title}.`, aboutContent.mission]),
  ...section("Cobertura", [
    `${coverageContent.title}. ${coverageContent.subtitle}.`,
    footerContent.coverage,
  ]),
  ...section("Como funciona", [
    ...howItWorksContent.steps.map(
      (step, index) => `${index + 1}. ${step.title}: ${step.description}`
    ),
    "",
    howItWorksContent.description,
    footerContent.disclaimer,
  ]),
  ...section("Teste grátis", [
    `${trialContent.terms}.`,
    endCtaContent.body,
    `${heroContent.trialChecks.join(". ")}.`,
  ]),
  ...section("Links", [
    `- [Buscar editais abertos em SP](${absoluteUrl(siteUrl, `/#${SEARCH_FIELD_ID}`)}): busca grátis, sem cadastro. Busca direta: ${absoluteUrl(siteUrl, "/")}?q={termo}`,
    `- [Falar com a gente](${absoluteUrl(siteUrl, CONTACT_HREF)}): pedir a licença de teste de 7 dias`,
    `- [Política de Privacidade](${absoluteUrl(siteUrl, PRIVACY_HREF)})`,
    `- [Conteúdo completo para LLMs](${absoluteUrl(siteUrl, "/llms-full.txt")})`,
  ]),
];

export const buildLlmsTxt = (siteUrl: string = siteConfig.url): string =>
  overview(siteUrl).join("\n");

export const buildLlmsFullTxt = (siteUrl: string = siteConfig.url): string =>
  [
    ...overview(siteUrl),
    ...section(
      "Funcionalidades",
      featureTabs.map((feature) => `- ${feature.title}: ${feature.description}`)
    ),
    ...section("Mercado de compras públicas", [
      marketContent.description,
      "",
      ...marketStats.map(
        (stat) =>
          `- ${stat.value} ${stat.label}. ${stat.source}: ${stat.sourceUrl} (consultado em ${stat.checkedOn})`
      ),
      "",
      marketContent.closing,
    ]),
    ...section(
      "Perguntas frequentes",
      faqItems.flatMap((item) => [`### ${item.question}`, "", item.answer, ""])
    ),
  ].join("\n");
