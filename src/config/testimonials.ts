import type { PlaceholderBlock, Testimonial } from "@/types";

export const testimonialsContent = {
  id: "depoimentos",
  eyebrow: "Depoimentos",
  title: "Quem vende ao governo com a Qore",
  description: "Equipes de licitação contam o que mudou na rotina.",
  badge: "Exemplo: depoimento fictício",
  tenurePrefix: "Cliente da Qore há",
  labels: {
    carousel: "Carrossel de depoimentos",
    track: "Depoimentos de clientes",
    previous: "Depoimento anterior",
    next: "Próximo depoimento",
    slide: (position: number, total: number) => `${position} de ${total}`,
    dot: (group: number, total: number) => `Ir para o grupo ${group} de ${total}`,
    rating: (stars: number) => `Nota ${stars} de 5`,
  },
} as const;

export const testimonials: PlaceholderBlock<Testimonial> = {
  placeholder: true,
  items: [
    {
      name: "Mariana Teixeira Ramos",
      role: "Analista de licitações",
      company: "Limpeza Modelo Ltda",
      tenureMonths: 8,
      rating: 5,
      quote:
        "Eu abria o PNCP todo dia de manhã e ainda perdia edital. Hoje o radar já mostra o que combina com a empresa e eu só decido o que disputar.",
    },
    {
      name: "Rogério Alves Pinto",
      role: "Sócio",
      company: "Conservadora Exemplo ME",
      tenureMonths: 5,
      rating: 5,
      quote:
        "Tenho três funcionários e nenhum setor de licitação. O resumo com a página citada me poupa a leitura do edital inteiro antes de decidir.",
    },
    {
      name: "Camila Duarte Nogueira",
      role: "Gestora comercial",
      company: "Soluções Exemplo em TI Ltda",
      tenureMonths: 11,
      rating: 5,
      quote:
        "O aviso de certidão perto de vencer já evitou que a gente chegasse no dia da sessão com documento fora do prazo.",
    },
    {
      name: "Paulo Henrique Meireles",
      role: "Consultor de licitações",
      company: "Assessoria Modelo S/S",
      tenureMonths: 6,
      rating: 5,
      quote:
        "Atendo vários CNPJs. Ver os prazos de todos os clientes no mesmo painel acabou com a minha planilha.",
    },
    {
      name: "Letícia Barros Sampaio",
      role: "Coordenadora administrativa",
      company: "Uniformes Exemplo Ind. e Com. Ltda",
      tenureMonths: 3,
      rating: 5,
      quote:
        "A pasta da proposta vem com os documentos reunidos. Eu confiro, ajusto e envio, sem recomeçar do zero a cada edital.",
    },
    {
      name: "Anderson Cavalcante Lima",
      role: "Diretor comercial",
      company: "Papelaria Modelo Ltda",
      tenureMonths: 14,
      rating: 5,
      quote:
        "A gente passou a disputar mais editais porque o radar mostra o motivo de cada aderência. Dá para explicar a escolha para a diretoria.",
    },
  ],
};
