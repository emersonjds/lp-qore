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
    "A Qore lê o PNCP, encontra os editais da sua empresa e resume cada um citando a página. Você só decide onde competir.",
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
  description: "A decisão de participar continua com a sua equipe.",
  cta: "Buscar editais agora",
  steps: [
    {
      number: "1",
      title: "Informe o CNPJ",
      description:
        "A Qore descobre o que a sua empresa vende e monta o seu radar. Sem formulário longo: o CNPJ é público.",
    },
    {
      number: "2",
      title: "Receba o radar",
      description: "Editais abertos em SP que combinam com a empresa, com a aderência de cada um.",
    },
    {
      number: "3",
      title: "Decida e responda",
      description:
        "Leia o resumo com a página citada, confira habilitação e prazos e monte a proposta para revisar.",
    },
  ],
};

export const endCtaContent = {
  eyebrow: "Licença de teste",
  trust: "Seus dados são usados só para liberar a licença.",
  title: "Qual edital está aberto para a sua empresa hoje?",
  body: "Peça a licença de teste de 7 dias e veja a Qore com os dados da sua empresa.",
  reasons: [
    "Radar montado a partir do CNPJ",
    "Resumo com a página citada",
    "Prazos e certidões no mesmo lugar",
  ],
  searchPrompt: "Prefere buscar primeiro?",
  searchLabel: "Buscar editais",
} as const;

export const footerContent = {
  pitch: "Editais abertos de SP que combinam com a sua empresa, em um só lugar.",
  coverage: "Cobertura: estado de São Paulo.",
  disclaimer:
    "A Qore informa riscos e prazos. A decisão de habilitação é da comissão de contratação.",
} as const;

export const contactContent = {
  eyebrow: "Contato",
  title: "Falar com a gente",
  description:
    "Conte o porte da empresa e quantas licitações disputa por mês. A equipe da Qore retorna pelo e-mail ou WhatsApp informado.",
} as const;
