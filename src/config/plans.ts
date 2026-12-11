import type { Plan, PlanComparisonRow } from "@/types";

export const LAUNCH_DISCOUNT = 0.2;
export const ANNUAL_MONTHS_CHARGED = 10;

export const plansContent = {
  eyebrow: "Planos",
  title: "Escolha como a sua empresa disputa",
  lead: "7 dias grátis, sem cartão de crédito.",
  launchCondition:
    "Lançamento: 20% de desconto por 12 meses para contratos fechados até 30/06/2027. Depois, vale a tabela.",
  discountBadge: "-20%",
  units: { month: "por mês", cnpj: "por CNPJ por mês" },
  billedUnits: { month: "", cnpj: " por CNPJ" },
  billing: {
    legend: "Cobrança",
    monthly: "Mensal",
    annual: "Anual",
    annualBadge: "-2 meses",
    billedMonthly: "cobrado mensalmente",
    billedAnnually: "cobrado anualmente:",
  },
  labels: {
    listPrice: "Preço de tabela:",
    launchPrice: "Preço de lançamento:",
  },
  comparison: {
    summary: "Comparar planos",
    caption: "Comparação dos planos",
    featureHeader: "Recurso",
    included: "Incluído",
    notIncluded: "Não incluído",
  },
  contactPrompt: "Empresa grande ou com regras próprias?",
  contactLabel: "Fale com nosso time",
} as const;

export const plans: readonly Plan[] = [
  {
    id: "essencial",
    name: "Essencial",
    audience: "Para quem disputa por conta própria",
    listPrice: 197,
    unit: "month",
    cta: "Testar o Essencial",
    features: [
      "1 CNPJ e 1 usuário",
      "Radar diário de editais do seu CNPJ",
      "30 resumos de edital por mês, com a página citada",
      "Prazos e certidões no calendário",
    ],
  },
  {
    id: "profissional",
    name: "Profissional",
    audience: "Para equipes que disputam toda semana",
    listPrice: 497,
    unit: "month",
    cta: "Testar o Profissional",
    badge: "Mais escolhido",
    features: [
      "Tudo do Essencial, com até 5 usuários",
      "Resumos de edital ilimitados",
      "Checklist de habilitação",
      "Pasta de proposta",
      "Equipe com papéis",
    ],
  },
  {
    id: "consultoria",
    name: "Consultoria",
    audience: "Para consultores com várias empresas",
    listPrice: 149,
    unit: "cnpj",
    cta: "Testar a Consultoria",
    features: [
      "Várias empresas em um só login",
      "Prazos de todos os clientes numa tela",
      "Dados de cada cliente separados",
      "Resumos de edital ilimitados",
      "Mínimo de 5 CNPJs",
    ],
  },
];

export const planComparison: readonly PlanComparisonRow[] = [
  { label: "CNPJs", values: { essencial: "1", profissional: "1", consultoria: "A partir de 5" } },
  { label: "Usuários", values: { essencial: "1", profissional: "Até 5", consultoria: "Até 5" } },
  {
    label: "Resumos de edital por mês",
    values: { essencial: "30", profissional: "Ilimitados", consultoria: "Ilimitados" },
  },
  { label: "Radar diário", values: { essencial: true, profissional: true, consultoria: true } },
  {
    label: "Checklist de habilitação",
    values: { essencial: false, profissional: true, consultoria: true },
  },
  {
    label: "Pasta de proposta",
    values: { essencial: false, profissional: true, consultoria: true },
  },
  {
    label: "Papéis da equipe",
    values: { essencial: false, profissional: true, consultoria: true },
  },
  {
    label: "Várias empresas num login",
    values: { essencial: false, profissional: false, consultoria: true },
  },
];
