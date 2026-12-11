import type { FeatureTab } from "@/types";

export const featuresContent = {
  eyebrow: "Funcionalidades",
  title: "Uma tela para cada etapa da licitação",
  description: "Do radar ao envio, tudo com os dados da sua empresa.",
} as const;

export const featureTabs: readonly FeatureTab[] = [
  {
    id: "radar",
    label: "Radar de editais",
    title: "Os editais certos chegam até você",
    description:
      "Editais abertos em SP que combinam com o CNPJ da sua empresa, ordenados por aderência.",
    bullets: [
      "Aderência de 0 a 100, com o motivo",
      "Órgão, valor e prazo antes de abrir o edital",
      "Aviso diário só com o que é novo",
    ],
    note: "Aderência mostra o quanto o edital combina com o que a sua empresa vende. Não é chance de vencer.",
  },
  {
    id: "resumo",
    label: "Resumo do edital",
    title: "O edital resumido, com a página citada",
    description:
      "Objeto, habilitação, prazos e riscos em poucos blocos. Cada ponto aponta a página do edital.",
    bullets: [
      "Gerado por IA, com fonte e data de geração",
      "Cada afirmação leva à página de origem",
      "Pergunte ao edital e veja a resposta com a página",
    ],
  },
  {
    id: "checklist",
    label: "Checklist de habilitação",
    title: "O que o edital pede, ao lado do que você tem",
    description:
      "Lista de documentos de habilitação com o que está em dia, o que vence e o que falta.",
    bullets: [
      "Documentos exigidos extraídos do edital",
      "Cada item marcado como em dia, vencendo ou faltando",
      "A Qore mostra o risco. Quem decide a habilitação é a comissão",
    ],
  },
  {
    id: "prazos",
    label: "Prazos e certidões",
    title: "Prazos e certidões sem susto",
    description: "Sessão, esclarecimento e vencimento de certidão no mesmo calendário.",
    bullets: [
      "Aviso por e-mail antes de cada prazo",
      "Certidão perto de vencer aparece antes da disputa",
      "Calendário da equipe inteira",
    ],
  },
  {
    id: "proposta",
    label: "Proposta",
    title: "A pasta da proposta, pronta para revisar",
    description:
      "Documentos e modelos preenchidos com os dados da empresa, reunidos para você conferir e enviar.",
    bullets: [
      "Modelos preenchidos com o cadastro da empresa",
      "Conferência dos documentos que o edital exige",
      "Revisão humana antes de exportar",
    ],
  },
  {
    id: "equipe",
    label: "Equipe",
    title: "Analista e gestor no mesmo painel",
    description: "Cada pessoa vê o que precisa, e o gestor acompanha os prazos de todos.",
    bullets: ["Papéis para analista e gestor", "Convite por e-mail", "Visão de prazos da equipe"],
  },
];
