import type { MarketStat } from "@/types";

const MGI_2025_URL =
  "https://agenciagov.ebc.com.br/noticias/202601/ano-de-2025-e-marcado-pela-inovacao-no-mercado-de-compras-publicas-brasileiro";

export const marketContent = {
  eyebrow: "Mercado",
  title: "O governo compra mais de R$ 1 tri por ano. Tudo fica no PNCP.",
  description:
    "É dinheiro público, com regra clara e publicação obrigatória. A Qore separa a parte que é da sua empresa.",
  source: "Fonte: Ministério da Gestão e da Inovação (MGI), balanço de 2025 divulgado em jan/2026",
  sourceUrl: MGI_2025_URL,
  cta: "Ver editais abertos",
} as const;

export const marketStats: readonly MarketStat[] = [
  {
    value: "R$ 1 tri",
    label: "em contratações homologadas no PNCP em 2025",
    source:
      "Fonte: Ministério da Gestão e da Inovação (MGI), balanço de 2025 divulgado em jan/2026",
    sourceUrl: MGI_2025_URL,
    checkedOn: "2026-12-10",
  },
  {
    value: "R$ 272,6 bi",
    label: "em 481,7 mil compras feitas com microempresas e empresas de pequeno porte em 2025",
    source: "Fonte: Ministério da Gestão e da Inovação (MGI), jan/2026",
    sourceUrl: MGI_2025_URL,
    checkedOn: "2026-12-10",
  },
  {
    value: "cerca de 16%",
    label: "do PIB do Brasil equivalem às compras públicas",
    source: "Fonte: Ministério da Gestão e da Inovação (MGI), jan/2026",
    sourceUrl: MGI_2025_URL,
    checkedOn: "2026-12-10",
  },
  {
    value: "205",
    label: "sistemas de compras integrados ao PNCP em 2025, contra 105 em 2023",
    source: "Fonte: Ministério da Gestão e da Inovação (MGI), jan/2026",
    sourceUrl: MGI_2025_URL,
    checkedOn: "2026-12-10",
  },
];
