import type { Plan } from "@/types";

export const LAUNCH_DISCOUNT = 0.2;

export const plansContent = {
  eyebrow: "Planos",
  title: "Um plano para cada forma de disputar",
  lead: "Comece com 7 dias grátis. Sem cartão de crédito.",
  launchCondition:
    "20% nos primeiros 12 meses para contratos fechados até 30/06/2027. Depois, vale a tabela.",
  discountBadge: "-20%",
  units: { month: "/mês", cnpj: "por CNPJ" },
  labels: {
    listPrice: "Preço de tabela:",
    launchPrice: "Preço de lançamento:",
  },
  contactPrompt: "Empresa grande ou com necessidades próprias?",
  contactLabel: "Fale com nosso time",
} as const;

export const plans: readonly Plan[] = [
  {
    id: "essencial",
    name: "Essencial",
    audience: "Para quem disputa as próprias licitações",
    listPrice: 199,
    unit: "month",
    cta: "Testar o Essencial",
    features: [
      "Radar de editais do seu CNPJ",
      "Aviso diário por e-mail",
      "Resumo do edital com a página citada",
      "Prazos e certidões no calendário",
    ],
  },
  {
    id: "profissional",
    name: "Profissional",
    audience: "Para equipes que disputam toda semana",
    listPrice: 399,
    unit: "month",
    cta: "Testar o Profissional",
    badge: "Mais escolhido",
    features: [
      "Tudo do Essencial",
      "Checklist de habilitação",
      "Pacote de proposta",
      "Equipe com papéis e convites",
    ],
  },
  {
    id: "consultoria",
    name: "Consultoria",
    audience: "Para consultores com várias empresas",
    listPrice: 199,
    unit: "cnpj",
    cta: "Testar a Consultoria",
    features: [
      "Várias empresas em um só login",
      "Prazos de todos os clientes numa tela",
      "Dados de cada cliente separados",
      "Mínimo de 5 CNPJs",
    ],
  },
];
