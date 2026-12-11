import type { FeatureTab } from "@/types";

export const featuresContent = {
  eyebrow: "Funcionalidades",
  title: "Do edital à proposta, sem planilha no meio",
  description: "Seis telas. Uma por etapa da disputa. Todas com os dados da sua empresa.",
} as const;

export const featureTabs: readonly FeatureTab[] = [
  {
    id: "radar",
    label: "Radar",
    title: "Veja o edital antes de o concorrente abrir o e-mail",
    description:
      "A Qore cruza o CNPJ e o que você vende com os editais abertos. Você abre só o que tem chance de virar venda.",
    bullets: [
      "Aderência de 0 a 100, com o motivo",
      "Órgão, valor e prazo sem abrir o PDF",
      "Aviso diário só com o que é novo",
    ],
    note: "Aderência mostra o quanto o edital combina com o que a sua empresa vende. Não é chance de vencer.",
  },
  {
    id: "resumo",
    label: "Resumo",
    title: "O edital inteiro numa leitura curta",
    description:
      "Objeto, habilitação, prazos e riscos em blocos curtos. Cada ponto cita a página do edital.",
    bullets: [
      "Gerado por IA, com fonte e data",
      "Toda afirmação leva à página de origem",
      "Pergunte ao edital e veja a página da resposta",
    ],
  },
  {
    id: "checklist",
    label: "Checklist",
    title: "Descubra a cláusula que desclassifica antes da sessão",
    description:
      "Os documentos que o edital exige, lado a lado com o que a sua empresa tem: em dia, vencendo ou faltando.",
    bullets: [
      "Exigências extraídas do edital",
      "Cada item: em dia, vencendo ou faltando",
      "A Qore mostra o risco. A comissão decide a habilitação",
    ],
  },
  {
    id: "prazos",
    label: "Prazos",
    title: "Nenhum prazo, nenhuma certidão vencida",
    description:
      "Sessão, esclarecimento e validade de certidão no mesmo calendário, com aviso antes de cada data.",
    bullets: [
      "Aviso por e-mail antes de cada prazo",
      "Certidão vencendo aparece antes da disputa",
      "Calendário da equipe inteira",
    ],
  },
  {
    id: "proposta",
    label: "Proposta",
    title: "A pasta da proposta chega montada",
    description:
      "Modelos preenchidos com o cadastro da empresa e os documentos que o edital pede. Você revisa e envia.",
    bullets: [
      "Modelos com os dados da empresa",
      "Conferência dos documentos exigidos",
      "Revisão humana antes de exportar",
    ],
  },
  {
    id: "equipe",
    label: "Equipe",
    title: "Cada pessoa vê o que é dela. O gestor vê tudo.",
    description: "Analista, jurídico e gestor no mesmo painel, com os prazos de todos à vista.",
    bullets: ["Papéis para analista e gestor", "Convite por e-mail", "Prazos da equipe numa tela"],
  },
];
