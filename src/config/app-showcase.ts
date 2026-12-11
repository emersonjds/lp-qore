export const appShowcaseContent = {
  eyebrow: "Aplicativo",
  title: "A Qore no seu bolso",
  description:
    "O app para iOS e Android leva o radar de editais, os documentos e os prazos da empresa para o celular, com o mesmo acesso do painel.",
  features: [
    {
      id: "scan",
      title: "Escaneie e envie em PDF",
      text: "Fotografe a certidão: o recorte é automático e o PDF vai direto para a habilitação.",
    },
    {
      id: "sign",
      title: "Assine declarações e propostas",
      text: "Com certificado digital em nuvem, confirmado por Face ID ou biometria.",
    },
    {
      id: "notify",
      title: "Avisos de prazo e de sessão",
      text: "Notificação quando um edital combina com a empresa, quando um prazo aperta e antes da sessão pública.",
    },
    {
      id: "documents",
      title: "Certidões e habilitação na mão",
      text: "Tudo o que a habilitação pede, com aviso antes de cada certidão vencer.",
    },
  ],
  storeLinks: { ios: "", android: "" },
  badges: {
    appStore: { kicker: "Baixe na", name: "App Store" },
    googlePlay: { kicker: "Disponível no", name: "Google Play" },
  },
  carousel: {
    label: "Telas do aplicativo da Qore",
    slide: (position: number, total: number, name: string) =>
      `Tela ${position} de ${total}: ${name}`,
    dot: (position: number, name: string) => `Mostrar tela ${position}: ${name}`,
  },
  phone: {
    time: "9:41",
    pushApp: "Qore",
    pushTime: "agora",
    tabs: { radar: "Radar", documents: "Documentos", deadlines: "Prazos", profile: "Perfil" },
  },
  screens: {
    radar: {
      name: "Radar de editais",
      push: { title: "Radar", text: "3 editais novos combinam com sua empresa" },
      heading: "Novos para você",
      region: "São Paulo · hoje",
      adherence: "aderência",
      tenders: [
        {
          agency: "Prefeitura Municipal",
          object: "Notebooks e monitores para as escolas",
          adherence: 94,
          deadline: "Abre em 3 dias",
          value: "R$ 412 mil",
        },
        {
          agency: "Secretaria de Educação",
          object: "Kits de material escolar",
          adherence: 88,
          deadline: "Sessão em 18/12",
          value: "R$ 1,2 mi",
        },
        {
          agency: "Serviço de Água e Esgoto",
          object: "Licença de software de gestão",
          adherence: 81,
          deadline: "Propostas até 22/12",
          value: "R$ 96 mil",
        },
        {
          agency: "Câmara Municipal",
          object: "Manutenção de ar-condicionado",
          adherence: 76,
          deadline: "Abre em 6 dias",
          value: "R$ 58 mil",
        },
      ],
    },
    scanner: {
      name: "Scanner de documentos",
      heading: "Escanear documento",
      autoCrop: "Recorte automático",
      documentTitle: "Certidão negativa de débitos",
      documentIssuer: "Receita Federal · PGFN",
      fileName: "CND-Federal.pdf",
      fileMeta: "1 página · 214 KB",
      saved: "Salvo como PDF e anexado à habilitação do Pregão 45/2026",
    },
    signature: {
      name: "Assinatura eletrônica",
      heading: "Assinar documento",
      documentTitle: "Declaração de inexistência de fatos impeditivos",
      documentContext: "Pregão 45/2026 · 1 página",
      steps: [
        "Certificado digital em nuvem",
        "Confirmado com Face ID",
        "Carimbo de tempo aplicado",
      ],
      signedTitle: "Documento assinado",
      signedMeta: "10/12/2026, 14:32 · ICP-Brasil",
    },
    deadlines: {
      name: "Prazos e sessão",
      push: { title: "Pregão 45/2026", text: "Sessão pública começa em 30 min" },
      heading: "Certidões da habilitação",
      summary: "3 de 4 válidas",
      renew: "Renovar",
      certificates: [
        { name: "CND Federal", status: "Vence em 5 dias", isExpiring: true },
        { name: "FGTS", status: "Válida até 02/02/2027", isExpiring: false },
        { name: "CNDT Trabalhista", status: "Válida até 18/03/2027", isExpiring: false },
        { name: "CND Estadual SP", status: "Válida até 27/01/2027", isExpiring: false },
      ],
      upcomingHeading: "Próximos prazos",
      upcoming: [
        { when: "Hoje, 10h", what: "Sessão pública · Pregão 45/2026" },
        { when: "16/12", what: "Recurso · Pregão 38/2026" },
      ],
    },
  },
} as const;
