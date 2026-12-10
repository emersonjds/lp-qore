import type { HowItWorksStep } from "@/types";

export const headerCopy = {
  signIn: "Entrar",
  signUp: "Criar conta",
  requestAccess: "Receber acesso",
} as const;

export const heroContent = {
  eyebrow: "Editais abertos em São Paulo",
  title: "Encontre editais abertos em SP para sua empresa",
  subtitle: "Veja editais reais do PNCP em segundos. Sem cadastro.",
} as const;

export const howItWorksContent: {
  title: string;
  steps: readonly HowItWorksStep[];
} = {
  title: "Como funciona",
  steps: [
    { number: "1", title: "Busque", description: "Digite o que a sua empresa vende." },
    {
      number: "2",
      title: "Escolha um edital",
      description: "Veja órgão, valor e prazo antes de decidir.",
    },
    {
      number: "3",
      title: "Acompanhe os prazos",
      description: "Crie uma conta e receba aviso antes de vencer.",
    },
  ],
};

export const endCtaContent = {
  title: "Qual edital está aberto para a sua empresa hoje?",
  body: "Busque em SP agora. Para acompanhar prazos, crie uma conta.",
  primary: "Buscar editais",
  secondaryA: "Criar conta",
  secondaryB: "Receber acesso",
} as const;

export const footerContent = {
  slogan: "Editais abertos em SP, em um só lugar.",
  coverage: "Cobertura: estado de São Paulo.",
} as const;

export const contactContent = {
  eyebrow: "Contato",
  title: "Falar com a gente",
  description:
    "Conte o porte da empresa e quantas licitações disputa por mês. A equipe da Qore retorna pelo e-mail ou WhatsApp informado.",
} as const;
