const QUERY_DISPLAY_LIMIT = 40;

const displayQuery = (query: string): string =>
  query.length > QUERY_DISPLAY_LIMIT ? `${query.slice(0, QUERY_DISPLAY_LIMIT)}…` : query;

export const searchCopy = {
  label: "Buscar editais ou CNPJ",
  submit: "Buscar editais",
  submitLoading: "Buscando…",
  errorEmpty: "Digite o que a sua empresa vende.",
  errorShort: "Digite pelo menos 3 letras.",
  chipsLabel: "Experimente",
  chips: [
    "uniforme escolar",
    "limpeza",
    "software",
    "obras",
    "material de escritório",
    "alimentação escolar",
  ],
} as const;

export const cnpjCopy = {
  placeholder: "O que vende? Ou o CNPJ da empresa",
  helper:
    "Começando por São Paulo: os 645 municípios e os órgãos do estado. Digite o CNPJ para ver os editais da sua empresa.",
  errorCnpjLength: "O CNPJ tem 14 caracteres. Confira os números.",
  errorCpf: "Isso parece um CPF. Digite o CNPJ da empresa.",
  errorCnpjInvalid: "Esse CNPJ não parece certo. Confira os números.",
  loadingCompany: "Consultando o CNPJ…",
  loadingTenders: "Buscando editais…",
  slow: "A consulta está demorando. Continuamos tentando.",
  resultCount: (name: string, shown: number): string =>
    shown === 1
      ? `Empresa encontrada: ${name}. 1 edital aberto em SP.`
      : `Empresa encontrada: ${name}. ${shown} editais abertos em SP.`,
  companyLabel: "Empresa consultada",
  statusLabel: (label: string): string => `Situação cadastral: ${label}`,
  source:
    "Fonte: Receita Federal, via BrasilAPI. São dados públicos; não guardamos o seu CNPJ nesta página.",
  disclaimer:
    "Prévia por CNAE: editais abertos em SP que combinam com as atividades da empresa. A lista completa, ordenada por aderência à sua empresa, fica no painel.",
  lockedCount: (count: number): string =>
    count === 1
      ? "Pelo menos 1 outro edital aberto em SP"
      : `Pelo menos ${count} outros editais abertos em SP`,
  lockedHint: "Veja todos, com a aderência de cada um à sua empresa.",
  resultsFooter:
    "Esses são todos os editais abertos em SP que encontramos para esta empresa. No painel você acompanha os novos.",
  notFoundTitle: "Não encontramos esse CNPJ.",
  notFoundHint: "Confira os números ou busque pelo que a sua empresa vende.",
  downTitle: "Não conseguimos consultar o CNPJ agora.",
  pncpErrorTitle: "Não conseguimos buscar os editais agora.",
  retry: "Tentar de novo",
  searchByProduct: "Buscar pelo que a empresa vende",
  emptyTitle: "Nenhum edital aberto em SP combina com a atividade desta empresa agora.",
  emptyHint:
    "Novos editais abrem todo dia. Crie sua conta para ser avisado, ou busque pelo que a empresa vende.",
  emptyCta: "Receber aviso de novos editais",
  noTermsTitle: "Não conseguimos montar uma busca com a atividade desta empresa.",
  noTermsHint: "Busque pelo que a empresa vende, como “limpeza” ou “software”.",
  inactiveTitle: "Este CNPJ não está ativo na Receita Federal.",
  inactiveHint:
    "A prévia de editais só vale para CNPJ ativo. Confira o número ou busque pelo que a empresa vende.",
  statusLabels: {
    SUSPENSA: "Suspensa",
    INAPTA: "Inapta",
    BAIXADA: "Baixada",
    NULA: "Nula",
    OTHER: "Não ativa",
  },
  statusActive: "Ativa",
  sizeLabels: {
    "MICRO EMPRESA": "Microempresa",
    "EMPRESA DE PEQUENO PORTE": "Pequena empresa",
  },
} as const;

export const cnpjGateCopy = {
  recap: (name: string): string => `Empresa: ${name.length > 90 ? `${name.slice(0, 90)}…` : name}`,
  a: {
    title: "Crie sua conta para ver a lista completa",
    why: "Usamos para criar sua conta e avisar sobre os prazos.",
    next: "Na próxima tela você define a senha e já encontra os dados da sua empresa.",
    submit: "Criar conta e ver a lista",
  },
  b: {
    title: "Receba o acesso com a lista da sua empresa",
    why: "Usamos só para avisar quando seu acesso for liberado.",
    sub: "Estamos liberando acessos por ordem de chegada. Deixe seu e-mail e guardamos o CNPJ para você.",
    submit: "Quero acesso e a lista",
    successTitle: "Pronto, guardamos o seu CNPJ",
    successBody: (email: string): string => `Avisamos em ${email} quando seu acesso for liberado.`,
  },
  cnpjNote: "Seu CNPJ vai junto para a sua conta ficar pronta. Sem ele, você começa do zero.",
} as const;

export const CNAE_GENERIC_WORDS: ReadonlySet<string> = new Set(
  "de da do das dos e em às ao aos para com a o as os no na por ou outros outras outro outra demais não nao especificado especificada especificados especificadas anteriormente exceto inclusive principalmente comércio comercio varejista atacadista serviços servicos serviço atividades atividade prestados empresas similares relacionados artigos produtos".split(
    " "
  )
);

export const resultsCopy = {
  count: (shown: number, total: number, query: string): string => {
    const shownQuery = displayQuery(query);
    if (total > shown)
      return `Mostrando ${shown} de ${total} editais abertos em SP para “${shownQuery}”`;
    if (shown === 1) return `1 edital aberto em SP para “${shownQuery}”`;
    return `${shown} editais abertos em SP para “${shownQuery}”`;
  },
  refine: "Refinar busca",
  clear: "Limpar busca",
  loadingLive: "Buscando editais…",
  slow: "A consulta ao PNCP está demorando. Continuamos tentando.",
  loadMore: "Ver mais 10 editais",
  loadMoreLoading: "Carregando…",
  loadMoreDone: (shown: number): string => `Mais 10 editais carregados. Mostrando ${shown}.`,
  limit: "Refine o termo para ver outros editais.",
  loadMoreError: "Não conseguimos carregar mais editais.",
  emptyTitle: (query: string): string =>
    `Nenhum edital aberto em SP para “${displayQuery(query)}”.`,
  emptyHint: "Tente um termo mais geral, como “limpeza” ou “material de escritório”.",
  errorTitle: "Não conseguimos consultar o PNCP agora.",
  retry: "Tentar de novo",
  pncpPortal: "Ver no portal do PNCP",
  pncpPortalUrl: "https://pncp.gov.br/app/editais",
  offline: "Você está sem conexão. Confira a internet e tente de novo.",
  panelTitle: "Resultado da busca",
  newSearch: "Nova busca",
  reopen: (count: number | null): string =>
    count === null ? "Ver resultados" : `Ver resultados (${count})`,
} as const;

export const cardCopy = {
  cta: "Ver edital",
  valueUnknown: "Valor não divulgado",
  valueLabel: "Valor estimado",
  deadlineDays: (date: string, days: number): string =>
    days === 1
      ? `Propostas até ${date} · faltam 1 dia`
      : `Propostas até ${date} · faltam ${days} dias`,
  deadlineToday: "Propostas até hoje",
  deadlineTomorrow: "Propostas até amanhã",
  deadlinePassed: (date: string): string => `Prazo encerrado em ${date}`,
  deadlineUnknown: "Prazo não informado",
} as const;

export const tenderCopy = {
  back: "Voltar para a busca",
  breadcrumbLabel: "Trilha",
  breadcrumbRoot: "Editais",
  controlNumber: "Nº de controle PNCP",
  fullTitle: "Ver título completo",
  loadingLive: "Carregando edital…",
  fields: {
    agency: "Órgão",
    city: "Município",
    modality: "Modalidade",
    value: "Valor estimado",
    deadline: "Prazo para propostas",
    publishedAt: "Publicação",
    opensAt: "Abertura das propostas",
  },
  timeline: {
    label: "Linha do tempo do edital",
    published: "Publicação",
    opens: "Abertura",
    closes: "Encerramento",
    today: "Hoje",
  },
  similarTitle: "Editais parecidos",
  summaryTitle: "Resumo da Qore",
  summaryLead: "A Qore lê o edital inteiro e aponta a página de cada trecho.",
  summaryBlocks: ["Objeto", "Habilitação", "Riscos", "Prazos"],
  summaryCite: "pág.",
  summaryLocked: "Disponível ao acompanhar este edital",
  pncpLink: "Ver no PNCP",
  closedNote: "Este prazo já passou.",
  teaserTitle: "Com uma conta, você também vê",
  teaserItems: [
    "Documentos de habilitação exigidos",
    "Riscos de habilitação para a sua empresa",
    "Aviso de prazos por e-mail",
  ],
  primary: "Acompanhar este edital",
  helperA: "Leva 1 minuto. Você volta direto para este edital.",
  helperB: "Deixe seu e-mail e guardamos este edital para você.",
  notFoundTitle: "Não encontramos este edital.",
  notFoundBody: "Ele pode ter sido encerrado ou removido do PNCP.",
  notFoundSearch: "Buscar editais",
  errorTitle: "Não conseguimos carregar este edital agora.",
  retry: "Tentar de novo",
  documentTitle: (object: string): string =>
    `${object.length > 50 ? `${object.slice(0, 50)}…` : object} | Qore`,
  notFoundDocumentTitle: "Edital não encontrado | Qore",
} as const;

export const gateCopy = {
  recap: (object: string): string =>
    `Edital: ${object.length > 90 ? `${object.slice(0, 90)}…` : object}`,
  emailLabel: "E-mail",
  emailErrorEmpty: "Informe seu e-mail.",
  emailErrorInvalid: "Esse e-mail não parece certo. Confira e tente de novo.",
  privacyPolicy: "Política de Privacidade",
  a: {
    title: "Crie sua conta para acompanhar",
    why: "Usamos para criar sua conta e avisar sobre os prazos.",
    next: "Na próxima tela você define a senha e volta direto para este edital.",
    submit: "Criar conta e acompanhar",
    submitLoading: "Abrindo a Qore…",
    hasAccount: "Já tenho conta",
    termsLead: "Ao continuar, você aceita os Termos e a",
  },
  b: {
    title: "Receba o acesso com este edital",
    why: "Usamos só para avisar quando seu acesso for liberado.",
    sub: "Estamos liberando acessos por ordem de chegada. Deixe seu e-mail e guardamos este edital para você.",
    consentLead:
      "Ao enviar, você concorda em receber e-mails da Qore sobre o seu acesso e aceita a",
    submit: "Quero acesso e este edital",
    submitLoading: "Enviando…",
    successTitle: "Pronto, guardamos este edital",
    successBody: (email: string): string => `Avisamos em ${email} quando seu acesso for liberado.`,
    successCta: "Voltar para a busca",
    error: "Não conseguimos enviar agora. Tente de novo em instantes.",
    offline: "Você está sem conexão. Confira a internet e tente de novo.",
  },
} as const;

export const tenderPageMetadata = {
  title: "Edital",
  description:
    "Detalhes do edital, órgão, valor e prazo para propostas. Acompanhe este edital na Qore.",
} as const;
