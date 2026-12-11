import type { JobAreaId, JobOpening, WorkModelId } from "@/types";

export const jobAreas: readonly { id: JobAreaId; label: string }[] = [
  { id: "engenharia", label: "Engenharia" },
  { id: "dados-ia", label: "Dados e IA" },
  { id: "licitacoes-juridico", label: "Licitações e jurídico" },
  { id: "produto-design", label: "Produto e design" },
  { id: "clientes", label: "Clientes" },
];

export const workModels: readonly { id: WorkModelId; label: string }[] = [
  { id: "remoto", label: "Remoto" },
  { id: "hibrido-sp", label: "Híbrido São Paulo" },
];

export const careersContent = {
  metadata: {
    title: "Carreiras",
    description:
      "Vagas abertas na Qore: engenharia, dados e IA, licitações, produto e clientes. Trabalho remoto ou híbrido em São Paulo.",
  },
  hero: {
    eyebrow: "Carreiras",
    title: "Construa a Qore com a gente",
    lead: "Estamos montando o time que vai dar à pequena e à média empresa a clareza de quem tem uma equipe de licitações. Time pequeno, problema grande e decisão perto de quem faz.",
    cta: "Ver vagas abertas",
  },
  mission: {
    eyebrow: "Missão",
    title: "Licitar não precisa ser um departamento inteiro",
    text: "Lemos o PNCP, mostramos o que muda a decisão da empresa e deixamos a escolha com ela. Cada linha de código, cada resumo e cada conversa com cliente serve a essa clareza.",
  },
  culture: {
    title: "Cultura",
    items: [
      {
        title: "Clareza antes de volume",
        text: "Preferimos uma tela que responde a pergunta a dez que mostram tudo.",
      },
      {
        title: "Toda afirmação tem fonte",
        text: "No produto e entre nós: dado com origem, decisão com motivo escrito.",
      },
      {
        title: "Dono do problema, não da tarefa",
        text: "Quem pega um tema leva até o cliente usar, medir e contar o que aprendeu.",
      },
    ],
  },
  howWeWork: {
    title: "Como trabalhamos",
    items: [
      {
        title: "Escrita primeiro",
        text: "Spec curta antes de código, decisões registradas e reuniões com pauta.",
      },
      {
        title: "Entrega pequena e frequente",
        text: "Fatias que chegam ao cliente em dias, com teste e revisão de outra pessoa.",
      },
      {
        title: "Perto do cliente",
        text: "Engenharia, produto e licitações escutam juntos quem disputa pregão todo dia.",
      },
    ],
  },
  benefits: {
    eyebrow: "Para você",
    title: "Benefícios",
    items: [
      { title: "Remoto ou híbrido", text: "Trabalhe de onde rende mais; escritório em São Paulo." },
      { title: "Horário flexível", text: "Janela comum de reuniões e o resto do dia é seu." },
      { title: "Saúde", text: "Plano de saúde e odontológico para você e dependentes." },
      { title: "Equipamento", text: "Notebook de trabalho e auxílio para internet e home office." },
      { title: "Aprendizado", text: "Orçamento anual para cursos, livros e eventos." },
      { title: "Descanso", text: "30 dias de descanso remunerado por ano, CLT ou PJ." },
    ],
  },
  process: {
    title: "Processo seletivo",
    steps: [
      { title: "Inscrição", text: "Você envia LinkedIn e, se quiser, uma mensagem curta." },
      {
        title: "Conversa com o time",
        text: "30 minutos com quem vai trabalhar com você, sobre trajetória e interesse.",
      },
      {
        title: "Desafio prático",
        text: "Um problema real e pequeno, com prazo combinado e devolutiva escrita.",
      },
      {
        title: "Conversa final",
        text: "Com os fundadores, sobre o desafio, expectativas e próximos passos.",
      },
      { title: "Proposta", text: "Proposta por escrito, com tempo para você decidir." },
    ],
  },
  board: {
    id: "vagas",
    eyebrow: "Vagas",
    title: "Vagas abertas",
    areaLabel: "Filtrar por área",
    modelLabel: "Filtrar por modelo de trabalho",
    allAreas: "Todas as áreas",
    allModels: "Todos os modelos",
    listLabel: "Vagas abertas na Qore",
    count: (total: number) => (total === 1 ? "1 vaga" : `${total} vagas`),
    empty: "Nenhuma vaga com esses filtros agora.",
    clear: "Limpar filtros",
    viewOpening: "Ver vaga",
  },
  detail: {
    back: "Todas as vagas",
    apply: "Candidatar-se",
    aboutTitle: "Sobre a vaga",
    responsibilitiesTitle: "Responsabilidades",
    requirementsTitle: "Requisitos",
    niceToHaveTitle: "Diferenciais",
    offerTitle: "O que oferecemos",
    processTitle: "Processo seletivo",
    factsLabel: "Resumo da vaga",
  },
  form: {
    title: "Candidatar-se",
    lead: "Leva 2 minutos. Respondemos pelo e-mail informado.",
    labels: {
      name: "Nome completo",
      email: "E-mail",
      linkedin: "Perfil no LinkedIn",
      phone: "Telefone ou WhatsApp",
      message: "Mensagem",
    },
    optionalSuffix: " (opcional)",
    linkedinPlaceholder: "linkedin.com/in/seu-nome",
    phonePlaceholder: "(11) 98765-4321",
    messagePlaceholder: "Por que esta vaga combina com você?",
    honeypotLabel: "Não preencha este campo",
    privacyLead: "Usamos seus dados só para este processo seletivo, conforme a",
    privacyPolicyLabel: "Política de Privacidade",
    submit: "Enviar candidatura",
    sending: "Enviando sua candidatura...",
    reviewFields: "Revise os campos destacados.",
    success: "Recebemos sua candidatura. Vamos responder pelo e-mail informado.",
    error:
      "Não conseguimos enviar sua candidatura agora. Verifique a conexão e tente de novo em alguns minutos.",
  },
} as const;

export const jobOpenings: readonly JobOpening[] = [
  {
    slug: "engenheiro-software-senior-full-stack",
    title: "Engenheiro(a) de Software Sênior Full Stack",
    area: "engenharia",
    level: "Sênior",
    model: "remoto",
    contract: "CLT",
    summary:
      "TypeScript de ponta a ponta: painel em Next.js, API em Node e as telas que o cliente abre todo dia.",
    about:
      "Você vai construir o painel e a API que transformam milhares de editais em uma lista curta e confiável para cada empresa.",
    responsibilities: [
      "Entregar fatias verticais de produto, do banco à tela, com testes",
      "Desenhar APIs REST com contrato OpenAPI em dia",
      "Cuidar de performance, acessibilidade e segurança desde o início",
      "Revisar código e ajudar a manter a base legível para todo o time",
    ],
    requirements: [
      "Experiência sólida com TypeScript, Node e React em produção",
      "Vivência com Next.js e banco relacional (PostgreSQL)",
      "Prática com testes automatizados e integração contínua",
      "Comunicação escrita clara em português",
    ],
    niceToHave: [
      "Experiência com filas e jobs em background",
      "Contato anterior com dados públicos ou compras governamentais",
    ],
  },
  {
    slug: "engenheiro-mobile-react-native",
    title: "Engenheiro(a) Mobile React Native",
    area: "engenharia",
    level: "Pleno/Sênior",
    model: "remoto",
    contract: "PJ",
    summary: "O app que avisa a empresa do edital certo na hora certa, com React Native e Expo.",
    about:
      "Você vai levar a Qore para o celular: alertas de editais, prazos e checklist na mão de quem está na rua vendendo.",
    responsibilities: [
      "Construir telas e fluxos do app com React Native e Expo",
      "Implementar notificações, sincronização e uso offline",
      "Publicar nas lojas e acompanhar crash e performance",
      "Trabalhar junto com design em cada detalhe de interação",
    ],
    requirements: [
      "Apps em React Native publicados na App Store e na Google Play",
      "TypeScript e testes de componente",
      "Atenção a acessibilidade e a telas pequenas",
    ],
    niceToHave: [
      "Experiência com Expo EAS e atualizações over-the-air",
      "Conhecimento de módulos nativos em iOS ou Android",
    ],
  },
  {
    slug: "engenheiro-machine-learning",
    title: "Engenheiro(a) de Machine Learning",
    area: "dados-ia",
    level: "Sênior",
    model: "remoto",
    contract: "CLT",
    summary:
      "Modelos que dizem quais editais combinam com cada empresa, com avaliação séria e em produção.",
    about:
      "Você vai treinar, avaliar e colocar em produção os modelos que ordenam editais por aderência ao negócio de cada cliente.",
    responsibilities: [
      "Construir modelos de classificação e ranqueamento de editais",
      "Definir métricas offline e online e acompanhar cada versão",
      "Levar modelos a produção com monitoramento e custo sob controle",
      "Trabalhar com dados para garantir bases limpas e rastreáveis",
    ],
    requirements: [
      "Experiência com Python e bibliotecas de ML em produção",
      "Base sólida de estatística e avaliação de modelos",
      "Vivência com embeddings e busca vetorial",
    ],
    niceToHave: [
      "Experiência com texto em português e documentos longos",
      "Conhecimento de MLOps e versionamento de dados",
    ],
  },
  {
    slug: "ai-applied-engineer",
    title: "AI Applied Engineer (LLM, RAG, avaliação)",
    area: "dados-ia",
    level: "Pleno/Sênior",
    model: "remoto",
    contract: "PJ",
    summary:
      "Resumos de edital que citam a página certa: LLM, RAG e avaliação contínua de qualidade.",
    about:
      "Você vai construir os resumos e o checklist que leem o edital pela empresa, sempre com a página de origem citada.",
    responsibilities: [
      "Desenhar pipelines de RAG sobre editais e anexos em PDF",
      "Criar conjuntos de avaliação e medir cada mudança de prompt ou modelo",
      "Controlar custo, latência e alucinação em produção",
      "Explicar ao time de produto o que o modelo consegue e o que não consegue",
    ],
    requirements: [
      "Experiência prática com LLMs em produto, não só protótipo",
      "Python ou TypeScript no dia a dia",
      "Vivência com recuperação de informação e avaliação de respostas",
    ],
    niceToHave: [
      "Extração de tabelas e texto de PDFs difíceis",
      "Experiência com documentos jurídicos ou regulatórios",
    ],
  },
  {
    slug: "forward-deployed-engineer",
    title: "Forward Deployed Engineer (FDE)",
    area: "engenharia",
    level: "Sênior",
    model: "hibrido-sp",
    contract: "CLT",
    summary:
      "Engenharia ao lado do cliente: implantar, integrar e transformar dor real em produto.",
    about:
      "Você vai trabalhar com as primeiras empresas clientes, entender como elas licitam e trazer para o produto o que funciona na prática.",
    responsibilities: [
      "Implantar a Qore em clientes e integrar com os sistemas que eles já usam",
      "Construir soluções rápidas e levar as que se repetem para o produto",
      "Visitar clientes em São Paulo e acompanhar sessões de pregão",
      "Registrar aprendizados e priorizar com produto e engenharia",
    ],
    requirements: [
      "Experiência como engenheiro(a) de software full stack",
      "Facilidade para conversar com cliente e traduzir problema em escopo",
      "Disponibilidade para encontros presenciais em São Paulo",
    ],
    niceToHave: [
      "Passagem por consultoria, implantação ou suporte técnico B2B",
      "Conhecimento de compras públicas",
    ],
  },
  {
    slug: "engenheiro-dados-ingestao-pncp",
    title: "Engenheiro(a) de Dados (ingestão PNCP)",
    area: "dados-ia",
    level: "Pleno/Sênior",
    model: "remoto",
    contract: "CLT",
    summary:
      "Ingestão confiável do PNCP, CNPJ e anexos de edital, todos os dias e sem perder nada.",
    about:
      "Você vai cuidar da base que sustenta tudo: coletar, limpar e versionar editais, órgãos e empresas a partir das fontes públicas.",
    responsibilities: [
      "Construir e operar pipelines de ingestão do PNCP e de bases de CNPJ",
      "Garantir qualidade, deduplicação e rastreabilidade de cada registro",
      "Monitorar falhas das fontes e recuperar dados sem retrabalho manual",
      "Modelar dados para busca, alertas e análises",
    ],
    requirements: [
      "Experiência com Python ou TypeScript em pipelines de dados",
      "SQL avançado e PostgreSQL",
      "Vivência com orquestração e reprocessamento idempotente",
    ],
    niceToHave: [
      "Experiência com APIs públicas instáveis e grandes volumes de PDF",
      "Conhecimento de busca textual e vetorial",
    ],
  },
  {
    slug: "analista-senior-licitacoes",
    title: "Analista Sênior de Licitações",
    area: "licitacoes-juridico",
    level: "Sênior",
    model: "hibrido-sp",
    contract: "CLT",
    summary: "Quem já disputou pregão ensinando o produto a ler edital como um especialista.",
    about:
      "Você vai ser a referência do time em licitações: validar o que a Qore mostra, desenhar checklists e conversar com clientes.",
    responsibilities: [
      "Revisar resumos e checklists gerados a partir dos editais",
      "Definir regras de aderência por segmento e porte de empresa",
      "Apoiar clientes na leitura de editais e na preparação de documentos",
      "Treinar o time em modalidades, prazos e documentação",
    ],
    requirements: [
      "Experiência de 5 anos ou mais em licitações do lado do fornecedor",
      "Domínio da Lei 14.133 e do pregão eletrônico",
      "Organização e escrita clara",
    ],
    niceToHave: [
      "Experiência com portais como Compras.gov.br e BLL",
      "Vivência em consultoria de licitações",
    ],
  },
  {
    slug: "advogado-licitacoes-contratos-publicos",
    title: "Advogado(a) especialista em licitações e contratos públicos (Lei 14.133)",
    area: "licitacoes-juridico",
    level: "Sênior",
    model: "hibrido-sp",
    contract: "PJ",
    summary:
      "Garantir que cada orientação da Qore esteja certa à luz da Lei 14.133 e da jurisprudência.",
    about:
      "Você vai dar segurança jurídica ao produto e aos clientes: revisar conteúdos, acompanhar mudanças normativas e orientar o time.",
    responsibilities: [
      "Revisar textos, checklists e alertas do produto sob a Lei 14.133",
      "Acompanhar normas, decretos e entendimentos dos tribunais de contas",
      "Apoiar a preparação de impugnações e recursos de clientes",
      "Orientar o time em contratos, LGPD e termos de uso",
    ],
    requirements: [
      "Inscrição ativa na OAB",
      "Atuação comprovada em licitações e contratos administrativos",
      "Conhecimento profundo da Lei 14.133",
    ],
    niceToHave: [
      "Pós-graduação em direito administrativo",
      "Experiência com empresas de tecnologia",
    ],
  },
  {
    slug: "product-designer-senior",
    title: "Product Designer Sênior",
    area: "produto-design",
    level: "Sênior",
    model: "remoto",
    contract: "PJ",
    summary: "Desenhar telas que tornam um edital de 80 páginas uma decisão de 2 minutos.",
    about:
      "Você vai desenhar a experiência da Qore no painel e no app, da busca ao envio da proposta, com pesquisa e dados de uso.",
    responsibilities: [
      "Conduzir pesquisa com clientes e transformar achados em fluxos",
      "Desenhar interfaces e manter o sistema de design",
      "Prototipar e testar com usuários antes de construir",
      "Trabalhar lado a lado com engenharia até a entrega",
    ],
    requirements: [
      "Portfólio com produtos B2B complexos",
      "Domínio de Figma e de sistemas de design",
      "Atenção a acessibilidade e a mobile first",
    ],
    niceToHave: ["Experiência com visualização de dados", "Noções de HTML e CSS"],
  },
  {
    slug: "customer-success-implantacao-b2b",
    title: "Customer Success / Implantação B2B",
    area: "clientes",
    level: "Pleno",
    model: "hibrido-sp",
    contract: "CLT",
    summary: "Levar cada cliente do cadastro ao primeiro edital disputado com a Qore.",
    about:
      "Você vai implantar a Qore nas empresas clientes, acompanhar o uso e trazer para o time o que elas precisam.",
    responsibilities: [
      "Conduzir a implantação: perfil da empresa, CNAEs, documentos e alertas",
      "Acompanhar indicadores de uso e agir antes do cliente desistir",
      "Registrar pedidos e dores para produto",
      "Criar materiais de ajuda e treinamentos curtos",
    ],
    requirements: [
      "Experiência com sucesso do cliente ou implantação em software B2B",
      "Comunicação clara por escrito, telefone e vídeo",
      "Organização para acompanhar várias contas ao mesmo tempo",
    ],
    niceToHave: [
      "Conhecimento de licitações ou de vendas para o governo",
      "Experiência com CRM e ferramentas de suporte",
    ],
  },
];
