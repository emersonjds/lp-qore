export const simulatedScreenCopy = {
  tag: "Exemplo ilustrativo",
  footer: "Dados fictícios",
} as const;

export const heroVisual = {
  windowTitle: "Pregão eletrônico 104/2026 • Órgão Exemplo",
  matchLabel: "Aderência",
  match: "87%",
  document: {
    title: "Edital (PDF)",
    pageIndicator: "Pág. 12 de 84",
    clauseLabel: "Cláusula de habilitação",
    before:
      "4.1 Da qualificação econômica. O balanço patrimonial deverá ser apresentado na forma da lei...",
    clauseNumber: "4.2.",
    clause:
      "Responsável técnico com registro ativo no conselho profissional e atestado de capacidade técnica compatível com o objeto.",
    after: [
      "4.3 As certidões emitidas pela internet terão a autenticidade verificada pelo pregoeiro...",
      "4.4 Comprovação de patrimônio líquido não inferior a 10% do valor estimado...",
    ],
    verifiedLabel: "Conferido na página",
  },
  summary: {
    title: "Resumo gerado por IA",
    source: "Fonte: edital, p. 12",
    generatedOn: "Gerado em 10/12/2026",
    generatedOnIso: "2026-12-10",
    items: [
      {
        label: "Exigência técnica",
        page: "p. 12, item 4.2",
        text: "Responsável técnico com registro ativo e atestado de capacidade técnica.",
      },
      {
        label: "Prazo de entrega",
        page: "p. 18, item 7.1",
        text: "30 dias corridos após a ordem de fornecimento, em remessa única.",
      },
      {
        label: "Garantia da proposta",
        page: "p. 24, item 9.3",
        text: "1% do valor estimado, até 24h antes da sessão pública.",
      },
    ],
    alert: {
      label: "Ponto de atenção",
      page: "p. 8",
      text: "Visita técnica facultativa, com declaração formal do responsável legal.",
    },
  },
} as const;

export const radarScreen = {
  windowTitle: "Radar de editais • Empresa Exemplo Ltda",
  title: "Editais abertos que combinam com o CNPJ",
  updatedAt: "Atualizado hoje às 08h",
  columns: ["Órgão", "Objeto", "Valor estimado", "Sessão", "Aderência"],
  rows: [
    {
      agency: "Prefeitura Municipal Exemplo",
      object: "Fornecimento de material de limpeza e higiene",
      value: "R$ 840.000,00",
      session: "18/03/2026 09h00",
      match: "94",
    },
    {
      agency: "Autarquia Exemplo de Saneamento",
      object: "Serviços de limpeza predial com fornecimento de insumos",
      value: "R$ 1.450.000,00",
      session: "24/03/2026 10h30",
      match: "88",
    },
    {
      agency: "Secretaria Exemplo de Educação",
      object: "Aquisição de produtos de higiene para escolas",
      value: "R$ 620.000,00",
      session: "30/03/2026 14h00",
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
  windowTitle: "Checklist de habilitação • Empresa Exemplo Ltda",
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
  windowTitle: "Prazos e certidões • Empresa Exemplo Ltda",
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
  windowTitle: "Equipe • Empresa Exemplo Ltda",
  title: "Prazos da equipe",
  kpis: [
    { label: "Editais acompanhados", value: "12" },
    { label: "Prazos nesta semana", value: "4" },
    { label: "Pessoas na equipe", value: "3" },
  ],
  members: [
    { initials: "AE", name: "Analista Exemplo 1", role: "Analista", deadlines: "2 prazos" },
    { initials: "AF", name: "Analista Exemplo 2", role: "Analista", deadlines: "1 prazo" },
    { initials: "GE", name: "Gestora Exemplo", role: "Gestora", deadlines: "Acompanha todos" },
  ],
  invite: "Convidar por e-mail",
} as const;
