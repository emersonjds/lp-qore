import type { Testimonial } from "@/types";

export const testimonialsContent = {
  id: "depoimentos",
  eyebrow: "Depoimentos",
  title: "Quem vende para o governo está disputando mais",
  intro: "Menos tempo lendo edital. Mais tempo montando proposta.",
  disclosure: "Depoimentos ilustrativos",
  tenurePrefix: "Cliente da Qore há",
  labels: {
    list: "Depoimentos de clientes",
    rating: (stars: number) => `Nota ${stars} de 5`,
  },
} as const;

export const testimonials: readonly Testimonial[] = [
  {
    name: "Mariana Duarte",
    role: "Sócia, distribuidora de material de escritório",
    city: "Campinas",
    avatar: "/avatars/mariana.svg",
    tenureMonths: 4,
    rating: 5,
    quote:
      "Antes eu abria o PNCP toda manhã e lia edital por edital. Hoje abro a Qore, vejo os que combinam com a gente e vou direto na página que importa.",
  },
  {
    name: "Ricardo Almeida",
    role: "Gerente de licitações, manutenção predial",
    city: "Sorocaba",
    avatar: "/avatars/ricardo.svg",
    tenureMonths: 6,
    rating: 5,
    quote:
      "O checklist mostra o que o edital pede ao lado das nossas certidões. Paramos de descobrir certidão vencida na véspera da sessão.",
  },
  {
    name: "Patrícia Nogueira",
    role: "Consultora de licitações",
    city: "São Paulo",
    avatar: "/avatars/patricia.svg",
    tenureMonths: 5,
    rating: 5,
    quote: "Atendo nove empresas. Ver os prazos de todas numa tela só mudou a minha semana.",
  },
  {
    name: "André Matsumoto",
    role: "Diretor comercial, empresa de TI",
    city: "São José dos Campos",
    avatar: "/avatars/andre.svg",
    tenureMonths: 3,
    rating: 5,
    quote:
      "O resumo cita a página do edital. Confiro em segundos em vez de ler 80 páginas atrás da exigência técnica.",
  },
  {
    name: "Luciana Ferreira",
    role: "Proprietária, fornecedora de alimentação escolar",
    city: "Ribeirão Preto",
    avatar: "/avatars/luciana.svg",
    tenureMonths: 4,
    rating: 5,
    quote:
      "Somos uma empresa pequena. O aviso diário só com o que é novo fez a gente disputar pregões que antes nem via.",
  },
  {
    name: "Fernando Costa",
    role: "Coordenador comercial, fabricante de mobiliário",
    city: "Guarulhos",
    avatar: "/avatars/fernando.svg",
    tenureMonths: 2,
    rating: 5,
    quote:
      "A proposta sai montada com os documentos certos. A equipe revisa e envia, sem planilha paralela.",
  },
];
