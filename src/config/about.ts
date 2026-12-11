import type { TeamMember } from "@/types";

export const aboutContent = {
  eyebrow: "Quem somos",
  title: "Licitar não precisa ser um departamento inteiro",
  mission:
    "A Qore dá à pequena e à média empresa a clareza de quem tem uma equipe de licitações. Lemos o PNCP, mostramos o que muda a sua decisão e deixamos a escolha com você.",
  coverage: "Começando por São Paulo.",
  values: [
    {
      title: "Clareza antes de volume",
      text: "Mostramos o que muda a sua decisão, não tudo o que existe.",
    },
    {
      title: "Toda afirmação tem página",
      text: "Cada resumo cita a página do edital e a data em que foi gerado.",
    },
    {
      title: "A decisão é sua",
      text: "A Qore aponta riscos. Quem decide a habilitação é a comissão de contratação.",
    },
  ],
  teamLabel: "Time da Qore",
} as const;

export const team: readonly TeamMember[] = [
  {
    name: "Emerson Silva",
    role: "Cofundador · full stack, líder de front e mobile",
    avatar: "/avatars/emerson.svg",
  },
  { name: "Jairo Iglesias", role: "Backend", avatar: "/avatars/jairo.svg" },
  { name: "Flávio Márcio de Sousa", role: "Dados e IA", avatar: "/avatars/flavio.svg" },
  {
    name: "Wellington",
    role: "Produto e especialista em licitações",
    avatar: "/avatars/wellington.svg",
  },
];
