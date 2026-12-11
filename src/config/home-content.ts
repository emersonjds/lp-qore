import type { HowItWorksStep } from "@/types";

export const headerCopy = {
  signIn: "Entrar",
  signUp: "Criar conta",
  contactTeam: "Fale com nosso time",
} as const;

export const trialContent = {
  terms: "7 dias grátis, sem cartão de crédito",
} as const;

export const heroContent = {
  eyebrow: "Licitações em São Paulo",
  title: "Veja os editais de SP que combinam com a sua empresa",
  subtitle:
    "A Qore lê o PNCP, resume cada edital citando a página e avisa dos prazos e das certidões. Busque agora, sem cadastro.",
  secondaryCta: "Fale com nosso time",
  accountPrompt: "Já quer acompanhar?",
  accountLink: "Criar conta",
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
      description: "A Qore descobre o que a sua empresa vende e monta o seu radar.",
      why: "Sem formulário longo: o CNPJ é público.",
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
  title: "Qual edital está aberto para a sua empresa hoje?",
  body: "Peça a licença de teste de 7 dias e veja a Qore com os dados da sua empresa.",
  reasons: [
    "Radar montado a partir do CNPJ",
    "Resumo com a página citada",
    "Prazos e certidões no mesmo lugar",
  ],
  note: "A licença de teste de 7 dias é liberada pelo nosso time.",
  searchPrompt: "Prefere buscar primeiro?",
  searchLabel: "Buscar editais",
} as const;

export const footerContent = {
  slogan: "Editais abertos em SP, em um só lugar.",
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
