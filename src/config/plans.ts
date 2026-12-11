import type { Plan, PlaceholderBlock } from "@/types";

export const plansContent = {
  eyebrow: "Planos",
  title: "Um plano para o tamanho da sua operação",
  description: "Peça a licença de teste de 7 dias e veja a Qore com os dados da sua empresa.",
  banner: "Exemplo: valores e limites ainda não definidos",
  priceSuffix: "/mês",
  cta: "Fale com nosso time",
  largeCompanies: "Empresa grande ou com necessidades próprias?",
  note: "A licença de teste de 7 dias é liberada pelo nosso time depois do contato.",
} as const;

export const plans: PlaceholderBlock<Plan> = {
  placeholder: true,
  items: [
    {
      id: "essencial",
      name: "Essencial",
      audience: "Para quem está começando a vender ao governo",
      priceLabel: "R$ 000",
      features: [
        "Radar de editais de SP",
        "Resumo do edital gerado por IA, com a página citada",
        "Aviso de prazos por e-mail",
        "Cofre de documentos com aviso de vencimento",
      ],
    },
    {
      id: "profissional",
      name: "Profissional",
      audience: "Para a empresa que disputa editais toda semana",
      priceLabel: "R$ 000",
      badge: "Mais escolhido",
      features: [
        "Tudo do Essencial",
        "Checklist de habilitação por edital",
        "Pasta de proposta com modelos preenchidos",
        "Equipe com papéis de analista e gestor",
      ],
    },
    {
      id: "consultoria",
      name: "Consultoria",
      audience: "Para quem cuida de vários CNPJs",
      priceLabel: "R$ 000",
      features: [
        "Tudo do Profissional",
        "Várias empresas em um só acesso",
        "Visão dos prazos de todos os clientes",
      ],
    },
  ],
};
