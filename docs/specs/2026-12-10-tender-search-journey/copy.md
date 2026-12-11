# QORE-235 copy deck (pt-BR)

Source of every user-facing string in the tender search journey. Structure: `ia.md`. Behavior: `ux.md`.

Conventions: `{q}` is the query (truncated at 40 characters), `{n}` a number, `{data}` dd/mm, `{email}` the typed e-mail, `{objeto}` the tender object. Nothing below cites a number, client or logo. Lines marked [CHECK] were reviewed by the orchestrator: kept as written.

## 1. Header and hero

```
header.skipLink: "Ir para o conteúdo"
header.skipToSearch: "Ir para a busca"
header.a.signIn: "Entrar"
header.a.primary: "Criar conta"
header.b.primary: "Receber acesso"          // state B: no "Entrar"
header.close: "Fechar"

hero.eyebrow: "Editais abertos em São Paulo"
hero.h1: "Encontre editais abertos em SP para sua empresa"
hero.subhead: "Veja editais reais do PNCP em segundos. Sem cadastro."
hero.search.label: "Buscar editais ou CNPJ"   // QORE-242
hero.search.placeholder: "O que vende? Ou o CNPJ da empresa"   // QORE-242: the old 47-char string clipped at 375 px
hero.search.submit: "Buscar editais"
hero.search.submitLoading: "Buscando…"
hero.search.errorEmpty: "Digite o que a sua empresa vende."
hero.search.errorShort: "Digite pelo menos 3 letras."
hero.chips.label: "Experimente"
hero.chips: ["uniforme escolar", "limpeza", "software", "obras", "material de escritório", "alimentação escolar"]
hero.helper: "Dados do PNCP, o portal oficial de contratações públicas. Cobertura: só São Paulo. Digite o CNPJ para ver editais que combinam com a atividade da empresa."   // QORE-242

howItWorks.title: "Como funciona"
howItWorks.step1.title: "Busque"
howItWorks.step1.body: "Digite o que a sua empresa vende."
howItWorks.step2.title: "Escolha um edital"
howItWorks.step2.body: "Veja órgão, valor e prazo antes de decidir."
howItWorks.step3.title: "Acompanhe os prazos"
howItWorks.step3.body: "Crie uma conta e receba aviso antes de vencer."
```

CNPJ mode (QORE-242): the same field accepts a CNPJ (numeric or alphanumeric). The company card, preview states and gate strings (`cnpjCopy`, `cnpjGateCopy`) live in `cnpj-preview.md` section 3 and `src/config/tender-search.ts`.

## 2. Results

```
results.count.plural: "{n} editais abertos em SP para “{q}”"
results.count.singular: "1 edital aberto em SP para “{q}”"
results.count.partial: "Mostrando {n} de {total} editais abertos em SP para “{q}”"
results.refine: "Refinar busca"
results.clear: "Limpar busca"
results.loading.live: "Buscando editais…"
results.slow: "A consulta ao PNCP está demorando. Continuamos tentando."

card.cta: "Ver edital"
card.value.unknown: "Valor não divulgado"
card.value.label: "Valor estimado"
card.deadline.days: "Propostas até {data} · faltam {n} dias"
card.deadline.oneDay: "Propostas até {data} · faltam 1 dia"
card.deadline.today: "Propostas até hoje"
card.deadline.tomorrow: "Propostas até amanhã"
card.deadline.passed: "Prazo encerrado em {data}"
card.deadline.unknown: "Prazo não informado"

results.loadMore: "Ver mais 10 editais"
results.loadMore.loading: "Carregando…"
results.loadMore.done: "Mais 10 editais carregados. Mostrando {n}."
results.limit: "Refine o termo para ver outros editais."
results.loadMore.error: "Não conseguimos carregar mais editais."

results.empty.title: "Nenhum edital aberto em SP para “{q}”."
results.empty.hint: "Tente um termo mais geral, como “limpeza” ou “material de escritório”."

results.error.title: "Não conseguimos consultar o PNCP agora."
results.error.retry: "Tentar de novo"
results.error.pncp: "Ver no portal do PNCP"
results.offline: "Você está sem conexão. Confira a internet e tente de novo."
```

The urgency of the deadline chip comes from its color and thresholds in `ux.md`; the text is the same per day count.

## 3. Tender preview

```
tender.back: "Voltar para a busca"
tender.loading.live: "Carregando edital…"
tender.field.agency: "Órgão"
tender.field.city: "Município"
tender.field.modality: "Modalidade"
tender.field.value: "Valor"
tender.field.deadline: "Prazo para propostas"
tender.pncp.link: "Ver no PNCP"
tender.pncp.srSuffix: "abre em nova aba"
tender.closed.note: "Este prazo já passou."

tender.teaser.title: "Com uma conta, você também vê"
tender.teaser.item1: "Documentos de habilitação exigidos"
tender.teaser.item2: "Riscos de habilitação para a sua empresa"   // [CHECK] never state "apta/habilitada" as a verdict
tender.teaser.item3: "Aviso de prazos por e-mail"
tender.cta.primary: "Acompanhar este edital"
tender.cta.helper: "Leva 1 minuto. Você volta direto para este edital."      // state A
tender.cta.helperB: "Deixe seu e-mail e guardamos este edital para você."    // state B

tender.notFound.title: "Não encontramos este edital."
tender.notFound.body: "Ele pode ter sido encerrado ou removido do PNCP."
tender.notFound.search: "Buscar editais"
tender.notFound.pncp: "Ver no PNCP"
tender.error.title: "Não conseguimos carregar este edital agora."
tender.error.retry: "Tentar de novo"
tender.error.back: "Voltar para a busca"
```

## 4. Gate

```
gate.recap: "Edital: {objeto}"
gate.email.label: "E-mail"
gate.email.errorEmpty: "Informe seu e-mail."
gate.email.errorInvalid: "Esse e-mail não parece certo. Confira e tente de novo."
gate.close: "Fechar"

// State A (panel reachable: NEXT_PUBLIC_APP_URL set)
gate.a.title: "Crie sua conta para acompanhar"
gate.a.why: "Usamos para criar sua conta e avisar sobre os prazos."
gate.a.next: "Na próxima tela você define a senha e volta direto para este edital."
gate.a.submit: "Criar conta e acompanhar"
gate.a.submitLoading: "Abrindo a Qore…"
gate.a.hasAccount: "Já tenho conta"
gate.a.terms: "Ao continuar, você aceita os Termos e a Política de Privacidade."

// State B (panel not reachable yet)
gate.b.title: "Receba o acesso com este edital"
gate.b.why: "Usamos só para avisar quando seu acesso for liberado."
gate.b.sub: "Estamos liberando acessos por ordem de chegada. Deixe seu e-mail e guardamos este edital para você."
gate.b.consent: "Ao enviar, você concorda em receber e-mails da Qore sobre o seu acesso e aceita a Política de Privacidade."
gate.b.submit: "Quero acesso e este edital"
gate.b.submitLoading: "Enviando…"
gate.b.success.title: "Pronto, guardamos este edital"
gate.b.success.body: "Avisamos em {email} quando seu acesso for liberado."
gate.b.success.cta: "Voltar para a busca"
gate.b.error: "Não conseguimos enviar agora. Tente de novo em instantes."
gate.b.offline: "Você está sem conexão. Confira a internet e tente de novo."
```

## 5. End of page, FAQ, footer

```
endCta.title: "Qual edital está aberto para a sua empresa hoje?"
endCta.body: "Busque em SP agora. Para acompanhar prazos, crie uma conta."
endCta.primary: "Buscar editais"
endCta.secondary: "Criar conta"             // state B: "Receber acesso"

faq.eyebrow: "Dúvidas"
faq.title: "Perguntas frequentes"
faq.contactPrompt: "Não achou sua dúvida?"
faq.contactLabel: "Falar com a gente"
faq.q1: "O que é o PNCP?"
faq.a1: "É o Portal Nacional de Contratações Públicas, o site oficial onde órgãos públicos divulgam seus editais. A busca da Qore consulta os editais publicados nele."
faq.q2: "Por que só São Paulo?"
faq.a2: "A Qore cobre o estado de São Paulo. Preferimos cobrir bem uma região a cobrir várias pela metade."
faq.q3: "Buscar editais é grátis?"
faq.a3: "Sim. Buscar e abrir editais não exige cadastro."
faq.q4: "O que acontece depois que eu crio a conta?"
faq.a4: "O edital escolhido entra na sua lista. Você recebe aviso dos prazos e vê os documentos de habilitação exigidos e os riscos para a sua empresa. Depois, completa o perfil da empresa, sem pressa."
faq.q5: "Como vocês usam meus dados?"
faq.a5: "O e-mail serve para criar sua conta e avisar sobre os editais que você acompanha. Os detalhes estão na Política de Privacidade."

footer.contactLink: "Falar com a gente"
footer.nav.contact: "Contato"
footer.nav.privacy: "Política de Privacidade"
footer.nav.terms: "Termos de Uso"
footer.slogan: "Editais abertos em SP, em um só lugar."
footer.coverage: "Cobertura: estado de São Paulo."
```

## 6. SEO

```
seo.home.title: "Qore | Editais abertos em SP, direto do PNCP"
seo.home.description: "Busque editais abertos em SP publicados no PNCP, sem cadastro. Escolha um e acompanhe prazos e riscos de habilitação na Qore."
seo.og.title: "Qore: encontre editais abertos em SP"
seo.og.description: "Busca grátis nos editais do PNCP. Acompanhe prazos e riscos de habilitação com uma conta."
seo.tender.title: "{objeto truncado em 50} | Qore"
seo.tender.notFound.title: "Edital não encontrado | Qore"
seo.tender.description: "Detalhes do edital, órgão, valor e prazo para propostas. Acompanhe este edital na Qore."
```

`/edital/` is `noindex`.

## Notes for implementation

- `site.ts` still says "radar pelo CNPJ", "proposta ~80% pronta" and "645 municípios": replace with the SEO strings above.
- The current `faq.ts` (AI and bids) leaves the home page.
- `navigation.ts` loses the section anchors (the IA cuts the menu).
- "em segundos" is a promise: measure the real PNCP search time before publishing (UX timeout is 8 s).
