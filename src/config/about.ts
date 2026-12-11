import type { PlaceholderBlock, TeamMember } from "@/types";

export const aboutContent = {
  eyebrow: "Quem somos",
  title: "Licitação sem complicação para quem vende ao governo",
  mission:
    "A Qore existe para que a pequena e a média empresa disputem editais com a mesma clareza de quem tem um departamento de licitações. Lemos o PNCP, mostramos o que importa e deixamos a decisão com você.",
  coverage: "Hoje a cobertura é o estado de São Paulo.",
  values: [
    {
      title: "Clareza antes de volume",
      text: "Mostramos o que muda a sua decisão, não tudo o que existe.",
    },
    {
      title: "Fonte sempre citada",
      text: "Todo resumo aponta a página do edital e a data em que foi gerado.",
    },
    {
      title: "A decisão é sua",
      text: "A Qore informa riscos. Quem decide a habilitação é a comissão de contratação.",
    },
  ],
  teamBadge: "Exemplo: pessoa fictícia",
} as const;

export const team: PlaceholderBlock<TeamMember> = {
  placeholder: true,
  items: [1, 2, 3, 4].map((position) => ({
    name: `Nome Exemplo ${position}`,
    role: "Cargo de exemplo",
    bio: "Texto de exemplo sobre a pessoa.",
  })),
};
