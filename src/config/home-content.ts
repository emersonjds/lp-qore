import type { HowItWorksStep } from "@/types";

export const headerCopy = {
  signIn: "Entrar",
  signUp: "Criar conta",
  trialShort: "Testar grátis",
  menu: "Menu",
} as const;

export const trialContent = {
  terms: "7 dias grátis, sem cartão de crédito",
} as const;

export const heroContent = {
  eyebrow: "Licitações públicas · dados oficiais do PNCP",
  titleLines: ["O governo compra todo dia.", "A Qore mostra o que", "a sua empresa pode vender."],
  subtitle:
    "Encontre os editais certos para a sua empresa, entenda cada um com a página citada e não perca nenhum prazo.",
  trialCta: "Testar 7 dias grátis",
  trialChecks: ["Sem cartão de crédito", "Acesso liberado pelo nosso time"],
  notifications: [
    {
      label: "Novo edital",
      title: "Pregão eletrônico · Material de escritório",
      meta: "Aderência 92",
    },
    { label: "Prazo em 3 dias", title: "Sessão pública · Manutenção predial", meta: "Prazo" },
    { label: "Certidão vence em 7 dias", title: "CND federal", meta: "Certidão" },
  ],
  searchVariants: {
    legend: "Versão da busca",
    options: [
      { value: "a", label: "Versão A" },
      { value: "b", label: "Versão B" },
    ],
  },
} as const;

export const howItWorksContent: {
  eyebrow: string;
  title: string;
  description: string;
  cta: string;
  steps: readonly HowItWorksStep[];
} = {
  eyebrow: "Como funciona",
  title: "Do CNPJ à proposta em três passos",
  description: "A Qore prepara. A decisão de disputar é da sua equipe.",
  cta: "Buscar editais agora",
  steps: [
    {
      number: "1",
      title: "Digite o CNPJ",
      description:
        "A Qore descobre o que a sua empresa vende e monta o radar. Sem formulário: o CNPJ é público.",
    },
    {
      number: "2",
      title: "Receba o radar",
      description: "Só os editais abertos que combinam com a empresa, cada um com a sua aderência.",
    },
    {
      number: "3",
      title: "Decida e responda",
      description:
        "Leia o resumo com a página citada, confira a habilitação e revise a proposta já montada.",
    },
  ],
};

export const endCtaContent = {
  eyebrow: "Licença de teste",
  trust: "Seus dados são usados só para liberar a licença.",
  title: "Qual edital está aberto para a sua empresa hoje?",
  body: "7 dias com os dados da sua empresa. Sem cartão de crédito.",
  reasons: [
    "Radar montado a partir do CNPJ",
    "Resumo com a página citada",
    "Prazos e certidões no mesmo lugar",
  ],
  cta: "Criar conta grátis",
  checks: ["7 dias grátis", "Sem cartão de crédito"],
  searchPrompt: "Prefere buscar primeiro?",
  searchLabel: "Buscar editais",
} as const;

export const footerContent = {
  pitch: "Os editais que combinam com os produtos da sua empresa, em um só lugar.",
  disclaimer:
    "A Qore informa riscos e prazos. A decisão de habilitação é da comissão de contratação.",
} as const;

export const contactContent = {
  eyebrow: "Contato",
  title: "Falar com a gente",
  description:
    "Conte o porte da empresa e quantas licitações disputa por mês. A equipe da Qore retorna pelo e-mail ou WhatsApp informado.",
} as const;
