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
    role: "Cofundador · FDE / AI Applied Engineer",
  },
  { name: "Jairo Iglesias", role: "FDE / AI Applied Engineer" },
  { name: "Flávio Márcio de Sousa", role: "Data & Machine Learning" },
  {
    name: "Wellington",
    role: "PO e especialista em licitações",
  },
];
