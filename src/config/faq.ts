import type { FAQItem } from "@/types";

export const faqContent = {
  eyebrow: "Dúvidas",
  title: "Perguntas frequentes",
  contactPrompt: "Não achou sua dúvida?",
  contactLabel: "Falar com a gente",
} as const;

export const faqItems: readonly FAQItem[] = [
  {
    question: "O que é o PNCP?",
    answer:
      "É o Portal Nacional de Contratações Públicas, o site oficial onde órgãos públicos divulgam seus editais. A busca da Qore consulta os editais publicados nele.",
  },
  {
    question: "Por que só São Paulo?",
    answer:
      "A Qore cobre o estado de São Paulo. Preferimos cobrir bem uma região a cobrir várias pela metade.",
  },
  {
    question: "Buscar editais é grátis?",
    answer: "Sim. Buscar e abrir editais não exige cadastro.",
  },
  {
    question: "O que acontece depois que eu crio a conta?",
    answer:
      "O edital escolhido entra na sua lista. Você recebe aviso dos prazos e vê os documentos de habilitação exigidos e os riscos para a sua empresa. Depois, completa o perfil da empresa, sem pressa.",
  },
  {
    question: "Como vocês usam meus dados?",
    answer:
      "O e-mail serve para criar sua conta e avisar sobre os editais que você acompanha. Os detalhes estão na Política de Privacidade.",
  },
];
