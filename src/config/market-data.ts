import type { MarketStat } from "@/types";

export const marketContent = {
  eyebrow: "Mercado",
  title: "As compras públicas do país são divulgadas em um só portal",
  description:
    "Desde 30/12/2023, com a revogação da Lei 8.666/93, a Lei 14.133/2021 é o único regime de licitações e o PNCP é o canal oficial de divulgação. A Qore lê essa base para você.",
  closing: "Os números são nacionais. A Qore cobre os editais do estado de São Paulo.",
  cta: "Ver editais abertos em SP",
} as const;

export const marketStats: readonly MarketStat[] = [
  {
    value: "R$ 1 tri",
    label: "em contratações homologadas no PNCP em 2025",
    source:
      "Fonte: Ministério da Gestão e da Inovação (MGI), balanço de 2025 divulgado em jan/2026",
    sourceUrl:
      "https://agenciagov.ebc.com.br/noticias/202601/ano-de-2025-e-marcado-pela-inovacao-no-mercado-de-compras-publicas-brasileiro",
    checkedOn: "2026-12-10",
  },
  {
    value: "cerca de 16%",
    label: "do PIB do Brasil equivalem às compras públicas",
    source: "Fonte: Ministério da Gestão e da Inovação (MGI), jan/2026",
    sourceUrl:
      "https://agenciagov.ebc.com.br/noticias/202601/ano-de-2025-e-marcado-pela-inovacao-no-mercado-de-compras-publicas-brasileiro",
    checkedOn: "2026-12-10",
  },
  {
    value: "R$ 272,6 bi",
    label: "em 481,7 mil compras feitas com microempresas e empresas de pequeno porte em 2025",
    source: "Fonte: Ministério da Gestão e da Inovação (MGI), jan/2026",
    sourceUrl:
      "https://agenciagov.ebc.com.br/noticias/202601/ano-de-2025-e-marcado-pela-inovacao-no-mercado-de-compras-publicas-brasileiro",
    checkedOn: "2026-12-10",
  },
  {
    value: "205",
    label: "sistemas de compras integrados ao PNCP em 2025, contra 105 em 2023",
    source: "Fonte: Ministério da Gestão e da Inovação (MGI), jan/2026",
    sourceUrl:
      "https://agenciagov.ebc.com.br/noticias/202601/ano-de-2025-e-marcado-pela-inovacao-no-mercado-de-compras-publicas-brasileiro",
    checkedOn: "2026-12-10",
  },
];
