import type { MarketStat } from "@/types";

export const marketContent = {
  eyebrow: "Mercado",
  title: "O maior comprador do Brasil publica tudo em um só lugar",
  description:
    "Desde 30/12/2023 o PNCP é a fonte oficial da divulgação de contratações públicas (Lei 14.133/2021). A Qore lê essa base para você.",
  closing: "Os números são nacionais. A Qore cobre os editais do estado de São Paulo.",
  cta: "Ver editais abertos em SP",
} as const;

export const marketStats: readonly MarketStat[] = [
  {
    value: "R$ 1 tri",
    label: "em contratações homologadas no PNCP em 2025",
    source: "Fonte: Ministério da Gestão e da Inovação (MGI), PNCP em Números, 2025",
    sourceUrl: "https://www.gov.br/pncp/pt-br",
    checkedOn: "2026-12-10",
  },
  {
    value: "12 a 16%",
    label: "do PIB do Brasil vem das compras públicas",
    source: "Fonte: MGI e IBGE, estimativa de participação das compras públicas no PIB",
    sourceUrl: "https://www.gov.br/compras/pt-br",
    checkedOn: "2026-12-10",
  },
  {
    value: "R$ 272,6 bi",
    label: "em 481,7 mil compras feitas com microempresas e empresas de pequeno porte em 2025",
    source: "Fonte: MGI, 2025",
    sourceUrl: "https://www.gov.br/compras/pt-br",
    checkedOn: "2026-12-10",
  },
  {
    value: "205",
    label: "sistemas de compras integrados ao PNCP, contra 105 em 2023",
    source: "Fonte: PNCP",
    sourceUrl: "https://www.gov.br/pncp/pt-br",
    checkedOn: "2026-12-10",
  },
];
