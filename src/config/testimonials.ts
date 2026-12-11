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
    brand: (company: string) => `Marca ${company}`,
  },
} as const;

export const testimonials: readonly Testimonial[] = [
  {
    name: "Mariana Duarte",
    role: "Sócia, papelaria e material de escritório",
    city: "Campinas",
    avatar: "/avatars/mariana.svg",
    company: { name: "Pautaviva Papelaria", monogram: "P", color: "#6d28d9" },
    tenureMonths: 4,
    rating: 5,
    quote:
      "Antes eu abria o PNCP toda manhã e lia edital por edital. Hoje abro a Qore, vejo os que combinam com a gente e vou direto na página que importa.",
  },
  {
    name: "Ricardo Almeida",
    role: "Gerente de licitações, loja de material de construção",
    city: "Sorocaba",
    avatar: "/avatars/ricardo.svg",
    company: { name: "Tijolar Materiais de Construção", monogram: "T", color: "#b91c1c" },
    tenureMonths: 6,
    rating: 5,
    quote:
      "O checklist mostra o que o edital pede ao lado das nossas certidões. Paramos de descobrir certidão vencida na véspera da sessão.",
  },
  {
    name: "Patrícia Nogueira",
    role: "Coordenadora de licitações, grupo de pavimentação",
    city: "São Paulo",
    avatar: "/avatars/patricia.svg",
    company: { name: "Asfaltrilha Pavimentação", monogram: "A", color: "#3f3f46" },
    tenureMonths: 5,
    rating: 5,
    quote: "Atendo nove empresas. Ver os prazos de todas numa tela só mudou a minha semana.",
  },
  {
    name: "André Matsumoto",
    role: "Diretor comercial, equipamentos táticos para forças policiais",
    city: "São José dos Campos",
    avatar: "/avatars/andre.svg",
    company: { name: "Escudal Equipamentos Táticos", monogram: "E", color: "#1e3a8a" },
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
    company: { name: "Merendália Alimentação Escolar", monogram: "M", color: "#15803d" },
    tenureMonths: 4,
    rating: 5,
    quote:
      "Somos uma empresa pequena. O aviso diário só com o que é novo fez a gente disputar pregões que antes nem via.",
  },
  {
    name: "Fernando Costa",
    role: "Coordenador comercial, locação de máquinas",
    city: "Guarulhos",
    avatar: "/avatars/fernando.svg",
    company: { name: "Movetra Locação de Máquinas", monogram: "M", color: "#92400e" },
    tenureMonths: 2,
    rating: 5,
    quote:
      "A proposta sai montada com os documentos certos. A equipe revisa e envia, sem planilha paralela.",
  },
];
