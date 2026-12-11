export const radarScreen = {
  windowTitle: "Radar de editais",
  title: "Editais abertos que combinam com o CNPJ",
  updatedAt: "Atualizado hoje às 08h",
  matchLabel: "Aderência",
  rows: [
    {
      modality: "Pregão eletrônico",
      agency: "Prefeitura Municipal",
      object: "Fornecimento de material de limpeza e higiene",
      value: "R$ 840.000,00",
      deadline: "Sessão em 3 dias",
      match: "94",
    },
    {
      modality: "Pregão eletrônico",
      agency: "Serviço de Água e Esgoto",
      object: "Serviços de limpeza predial com fornecimento de insumos",
      value: "R$ 1.450.000,00",
      deadline: "Sessão em 8 dias",
      match: "88",
    },
    {
      modality: "Concorrência",
      agency: "Secretaria de Educação",
      object: "Aquisição de produtos de higiene para escolas",
      value: "R$ 620.000,00",
      deadline: "Sessão em 15 dias",
      match: "76",
    },
  ],
} as const;

export const summaryScreen = {
  windowTitle: "Resumo do edital • Pregão 104/2026",
  title: "Resumo do edital",
  aiLabel: "Resumo gerado por IA",
  source: "Fonte: edital, com a página de cada ponto",
  generatedOn: "Gerado em 10/12/2026",
  generatedOnIso: "2026-12-10",
  clauses: [
    {
      label: "Objeto",
      page: "p. 3",
      text: "Fornecimento contínuo de material de limpeza por 12 meses, com entregas mensais.",
    },
    {
      label: "Habilitação técnica",
      page: "p. 27",
      text: "Atestado de capacidade técnica que comprove fornecimento similar.",
    },
    {
      label: "Critério econômico",
      page: "p. 43",
      text: "Índices de Liquidez Geral e Solvência Geral superiores a 1,00.",
    },
  ],
} as const;

export const checklistScreen = {
  windowTitle: "Checklist de habilitação",
  title: "Documentos que o edital pede",
  statusLabels: { ok: "Em dia", expiring: "Vencendo", missing: "Faltando" },
  items: [
    { document: "Certidão negativa de débitos federais", page: "p. 25", status: "ok" },
    { document: "Certidão de regularidade do FGTS", page: "p. 25", status: "expiring" },
    { document: "Atestado de capacidade técnica", page: "p. 27", status: "missing" },
    { document: "Balanço patrimonial de 2025", page: "p. 43", status: "ok" },
  ],
  note: "A Qore mostra o risco. Quem decide a habilitação é a comissão.",
} as const;

export const calendarScreen = {
  windowTitle: "Prazos e certidões",
  title: "Linha do tempo do pregão",
  milestones: [
    { step: "Esclarecimento", date: "12/03", note: "Até 3 dias úteis antes da sessão." },
    { step: "Certidão do FGTS vence", date: "14/03", note: "Renove antes da disputa." },
    { step: "Envio da proposta", date: "17/03", note: "Documentos e planilha anexados." },
    { step: "Sessão pública", date: "18/03", note: "Abertura às 09h00." },
  ],
  alertIndex: 1,
} as const;

export const proposalScreen = {
  windowTitle: "Pasta da proposta • Pregão 104/2026",
  title: "Pasta da proposta",
  progress: "3 de 4 itens conferidos",
  files: [
    { name: "Proposta comercial (modelo preenchido)", status: "Conferido" },
    { name: "Declarações exigidas no edital", status: "Conferido" },
    { name: "Documentos de habilitação", status: "Conferido" },
    { name: "Planilha de custos", status: "Para revisar" },
  ],
  reviewNote: "Revisão humana antes de exportar",
} as const;

export const teamScreen = {
  windowTitle: "Equipe",
  title: "Prazos da equipe",
  kpis: [
    { label: "Editais acompanhados", value: "12" },
    { label: "Prazos nesta semana", value: "4" },
    { label: "Pessoas na equipe", value: "3" },
  ],
  members: [
    { initials: "AL", name: "Ana Lima", role: "Analista", deadlines: "2 prazos" },
    { initials: "BR", name: "Bruno Reis", role: "Analista", deadlines: "1 prazo" },
    { initials: "CS", name: "Carla Souza", role: "Gestora", deadlines: "Acompanha todos" },
  ],
  invite: "Convidar por e-mail",
} as const;
