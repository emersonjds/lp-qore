# QORE-245: Marketing home (spec)

Status: proposed · Date: 2026-12-10 · Repo: `qore-lp` · Replaces the 0.2.0 home (hero + how-it-works + FAQ + end CTA).
Inputs: owner rejection of 0.2.0, Virtia LP (structure, rhythm, motion), previous Qore home (simulated screens, tour, count-up, split view), `docs/specs/2026-12-10-tender-search-journey/` (search QORE-235, CNPJ preview QORE-242), `qore-web/docs/product/*`.
Language: spec in English; every user-facing string is pt-BR and lives in `src/config/*`.

## 0. Decisions (no menu)

1. The home sells the product and keeps the search. Search + CNPJ field (QORE-235/242) stay untouched as the hero core; this spec only wraps them.
2. One conversion: **"Fale com nosso time"** = qualified form that releases a **7-day trial licence**. It opens as a dialog (never navigates, so the typed query and results survive: `src/lib/search-session.ts`). `/contato/` stays for deep links and the footer.
3. Honesty rule enforced by code, not by memory: fake content carries `placeholder: true`, is rendered only with `NEXT_PUBLIC_SHOW_PLACEHOLDERS=true`, and the production build fails if both are set (section 9).
4. Facts ship, inventions hide. Shipped to production: coverage strip (brasões), market data (each number with source), features, how it works, app teaser ("Em breve"), mission, FAQ, trial form. Hidden in production until real: testimonials, plans (QORE-140), team cards (QORE-49).
5. No new library. CSS + Web Animations API + existing `CountUp`, `reveal-observer`, `platform-tour-tabs` ports.
6. Cut (not built): mobile sticky CTA bar (header already carries the CTA at 375), nav links in header, autoplay carousels, parallax, client logo wall, "chance de vitória" anywhere, price-floor/go-no-go screen (proof pending, `2026-12-09-launch-scope.md` section 2).

Brand rules that apply to every string below: "a Qore"; SP only; present tense; never "piloto", "assine/assinar/assinatura"; never say a company "está habilitada" or "será inabilitada" (the product reports risk, the comissão decides); aderência is not chance of winning; AI content always says "gerado por IA", names the source and shows the generation date.

## 1. Section order

| #   | Section                     | id                 | Purpose                                                             | Ships to prod                  |
| --- | --------------------------- | ------------------ | ------------------------------------------------------------------- | ------------------------------ |
| 0   | Header                      | `site-header`      | Entrar, Criar conta, Fale com nosso time                            | yes                            |
| 1   | Hero                        | `busca-editais`    | Value in one line, search + CNPJ, animated product visual, dual CTA | yes                            |
| 2   | Cobertura (brasões marquee) | `cobertura`        | "We read what these buyers publish" (coverage, never clients)       | yes                            |
| 3   | Funcionalidades             | `funcionalidades`  | Show the product: 6 animated simulated screens                      | yes                            |
| 4   | Como funciona               | `como-funciona`    | 3 steps, CNPJ to proposal                                           | yes                            |
| 5   | Dados do mercado            | `mercado`          | Why now: 4 sourced numbers, count-up                                | yes                            |
| 6   | Depoimentos                 | `depoimentos`      | Proof before price                                                  | **no** (placeholder)           |
| 7   | Planos                      | `planos`           | Tiers, price slots, every CTA = trial                               | **no** (placeholder, QORE-140) |
| 8   | App iOS e Android           | `app`              | Teaser, "Em breve"                                                  | yes                            |
| 9   | Quem somos                  | `quem-somos`       | Mission + values (+ team cards)                                     | mission yes, team cards no     |
| 10  | FAQ                         | `faq`              | Objections, feeds JSON-LD                                           | yes                            |
| 11  | CTA final + formulário      | `licenca-de-teste` | Inline trial form                                                   | yes                            |
| 12  | Footer                      |                    | Legal, privacy, coverage, hidden Netlify twins                      | yes                            |

Why this order: product first (owner's complaint was "no features"), then the proof that it is simple (3 steps), then the market as "why now", then trust (testimonials) right before price, price, a low-stakes teaser, who is behind it, objections, close. Production without testimonials/plans still reads as a complete page: 0-1-2-3-4-5-8-9-10-11.

DOM order = reading order = visual order. No `order-*` utilities anywhere. Every section: `<section id aria-labelledby>` with one `<h2>`; hero has the only `<h1>`.

## 2. Header (`src/components/sections/header.tsx`, edit)

State A (`siteConfig.appUrl` set): `Entrar` (text link, `${appUrl}/signin`), `Criar conta` (outline button, `${appUrl}/signup`), `Fale com nosso time` (primary `TrialButton`).
State B (no appUrl): only `Fale com nosso time` (replaces today's "Receber acesso").
375px: logo + `Entrar` + `Fale com nosso time` (primary, `px-3`, label never shortened). `Criar conta` is hidden below `md` and reachable from hero helper link and final CTA. Total width check: logo 96 + Entrar 56 + CTA ~150 + gaps 16 = 318 <= 343. Implementer asserts no horizontal scroll at 375.
Targets 44px (`min-h-11`), focus ring existing. Sticky stays.

```
>=md : [Logo]                          Entrar  [Criar conta]  [Fale com nosso time]
375  : [Logo]                                   Entrar  [Fale com nosso time]
```

## 3. Hero (`hero.tsx` edit; new `hero-visual.tsx`, `hero-visual-animator.tsx` ported)

Layout:

- 375: single column: eyebrow, h1, subtitle, `TenderSearch`, helper row (`Fale com nosso time` as secondary button + `Criar conta` link). Product visual is not rendered below `lg` (`hidden lg:block`); features section carries the screens on mobile.
- 1024: grid 12, text+search col-span-7, visual col-span-5, visual `sticky top-24` so results can grow in the left column without losing it.
- 1440: same, container max 1200, headline `headline-xl`.

```
1024+                                              375
[eyebrow]                  +------------------+   [eyebrow]
[H1 .............]         | window: edital   |   [H1 ......]
[subtitle ........]         | p.12 clause  <-> |   [subtitle .]
[ Buscar editais ou CNPJ ]  | resumo IA  87%   |   [ search     ]
[chips]                     +------------------+   [Buscar editais]
[Fale com nosso time] Criar conta                  [Fale com nosso time]
[results grow here, left col]                      [results]
```

DOM order: eyebrow, h1, subtitle, TenderSearch, CTA row, (visual last). The visual is decorative-illustrative: container `aria-hidden="true"`? No: it has meaningful text; mark with `role="group"` + label from `accessibleLabels.heroVisual` ("Exemplo ilustrativo de resumo de edital") and include visible tag "Exemplo ilustrativo, dados fictícios". Tab order does not enter it (no focusables).

Dual CTA: "Buscar editais" is the existing search submit (primary, one per viewport). "Fale com nosso time" is secondary (outline) `TrialButton source="hero"`. Never two primary buttons in view.

Visual content (port `hero-split-view.tsx` + animator from old-lp, edit copy): left pane edital page with clause highlighted, right pane IA summary. Badge `Aderência 87%` with `CountUp` (rename from "Compatibilidade"). Summary pane carries AI label: `Resumo gerado por IA` + `Fonte: edital, p. 12` + `<time dateTime="2026-12-10">Gerado em 10/12/2026</time>`. Example date is fixed text, flagged illustrative.

States: the visual is static content, no loading/error. Search states belong to QORE-235/242 (unchanged).

Copy (`heroContent` in `home-content.ts`):

- eyebrow: `Licitações em São Paulo`
- title: `Veja os editais de SP que combinam com a sua empresa`
- subtitle: `A Qore lê o PNCP, resume cada edital citando a página e avisa dos prazos e das certidões. Busque agora, sem cadastro.`
- secondaryCta: `Fale com nosso time`
- accountLink: `Já quer acompanhar? Criar conta` (state A only; state B hides)
- visualTag: `Exemplo ilustrativo, dados fictícios`
- visual labels: `Aderência`, `Resumo gerado por IA`, `Fonte: edital, p. 12`, `Gerado em 10/12/2026`, `Cláusula de habilitação`, `Conferido na página`

Motion: eyebrow/h1/subtitle `hero-enter` (existing `--animate-hero-enter` 600ms) with stagger 0/80/160ms; visual enters at 240ms; animator highlights the clause then types the summary rows once (opacity/transform only, no layout). LCP element must be the h1 (text), never the visual. Reduced motion: final state rendered, no animator.

## 4. Cobertura: brasões marquee (`coverage-marquee.tsx`, `marquee-toggle.tsx` client)

Factual block: it ships to production (`placeholder: false`). It states coverage, never customers. Prefeituras are buyers, not Qore clients.

Copy (`coverageContent`):

- eyebrow: `Cobertura`
- title: `Editais de prefeituras de todo o estado de SP, direto do PNCP`
- caption: `Alguns dos municípios com editais publicados no PNCP. A Qore cobre os demais municípios do estado.`
- sources line (static, real): `Fontes: PNCP (Portal Nacional de Contratações Públicas) e Receita Federal, via BrasilAPI.`
- disclaimer: `Os brasões são símbolos oficiais dos municípios, exibidos só para indicar a cobertura. Não indicam parceria nem contrato.`
- pause button: `Pausar` / `Retomar` (aria-pressed), accessible name via `accessibleLabels.marqueeToggle` = `Pausar a rolagem dos brasões` / `Retomar a rolagem dos brasões`

Municipalities (order as listed by owner): São Paulo, Campinas, Guarulhos, São Bernardo do Campo, Santo André, Osasco, Ribeirão Preto, Sorocaba, São José dos Campos, Santos, Jundiaí, Piracicaba, Bauru, Mogi das Cruzes, Barueri.

Layout:

- 375: heading, caption, strip full-bleed (`-mx-4`), tiles 88x96, gap 12.
- 1024/1440: same strip inside `max-w-7xl`, edge fade masks left/right (decorative `aria-hidden` gradients, `pointer-events-none`), tiles 104x112.
- Tile = `<li><figure>`: `<img alt="Brasão de {município}" width height loading="lazy" decoding="async">` fixed box (img `h-14 w-auto object-contain`, same height all), colored (no grayscale, no opacity filter), and a visible name caption `aria-hidden="true"` (12px, `text-muted-foreground`; contrast 7.2:1 on `#f8f9ff`).
- Structure: one wrapper `<ul>` track A (real, announced) and one `<ul aria-hidden="true">` track B (duplicate, `alt=""`, `inert`). Container `role="region"` + `aria-label` from `accessibleLabels.coverageStrip` (`Municípios de SP com editais no PNCP`). Screen readers read 15 items once.

Motion: CSS `marquee` keyframes `translateX(0) -> translateX(-100%)` per track, 70s linear infinite (15 tiles, slower than Virtia's 38s: tiles are recognisable). Pause: `:hover` on the strip, plus the `MarqueeToggle` button (WCAG 2.2.2: moving content > 5s needs a keyboard/touch pause; hover alone is not enough). Toggle sets `data-paused="true"` on the strip; CSS `animation-play-state: paused`. Reduced motion (`prefers-reduced-motion: reduce`): no animation, track B `display:none`, track A becomes `flex-wrap` centered grid, toggle hidden. No-JS: marquee runs, toggle absent (it is progressive).

States: image load failure: tile keeps the caption (name stays visible), `alt` text shows; broken-image icon is hidden with `onError -> hidden` is NOT allowed (client JS on 30 images); instead assets are local files so failure = build-time test (section 11).

Assets: `public/brands/prefeituras/<slug>.svg` (prefer SVG; PNG fallback <= 8 KB, 2x of 56px height, run through `svgo`/`oxipng` or webp). Total strip weight budget <= 120 KB. Implementer downloads from Wikimedia Commons; for each file record exact file page URL, author and license in `public/brands/prefeituras/CREDITS.md` and in `coverage.ts` (`source`, `license`, `attribution`). Candidate search per municipality (exact file titles to be confirmed by implementer, not guessed here): `https://commons.wikimedia.org/w/index.php?search=Bras%C3%A3o+de+{Munic%C3%ADpio}&ns6=1`.

| slug                  | município             | Commons file page                                                                        | license       | author                            | attribution required |
| --------------------- | --------------------- | ---------------------------------------------------------------------------------------- | ------------- | --------------------------------- | -------------------- |
| sao-paulo             | São Paulo             | https://commons.wikimedia.org/wiki/File:Bras%C3%A3o_da_cidade_de_S%C3%A3o_Paulo.svg      | Public domain | not stated on the Commons page    | no                   |
| campinas              | Campinas              | https://commons.wikimedia.org/wiki/File:Bras%C3%A3o_de_Campinas.png                      | Public domain | not stated on the Commons page    | no                   |
| guarulhos             | Guarulhos             | https://commons.wikimedia.org/wiki/File:Bras%C3%A3o_de_Guarulhos.png                     | Public domain | Prefeitura Municipal de Guarulhos | no                   |
| sao-bernardo-do-campo | São Bernardo do Campo | https://commons.wikimedia.org/wiki/File:Bras%C3%A3o_S%C3%A3o_Bernardo_do_Campo.jpg       | Public domain | not stated on the Commons page    | no                   |
| santo-andre           | Santo André           | https://commons.wikimedia.org/wiki/File:Bras%C3%A3o_Santo_Andr%C3%A9.gif                 | Public domain | not stated on the Commons page    | no                   |
| osasco                | Osasco                | https://commons.wikimedia.org/wiki/File:Bras%C3%A3o_de_Osasco.svg                        | Public domain | Prefeitura de Osasco              | no                   |
| ribeirao-preto        | Ribeirão Preto        | https://commons.wikimedia.org/wiki/File:Bras%C3%A3o_de_Ribeir%C3%A3o_Preto.svg           | Public domain | Prefeitura de Ribeirão Preto      | no                   |
| sorocaba              | Sorocaba              | https://commons.wikimedia.org/wiki/File:Bras%C3%A3o_Municipal_de_Sorocaba-SP.png         | CC BY-SA 4.0  | ANDRADE, J. S.                    | yes                  |
| sao-jose-dos-campos   | São José dos Campos   | https://commons.wikimedia.org/wiki/File:Bras%C3%A3o_de_S%C3%A3o_Jos%C3%A9_dos_Campos.svg | Public domain | Prefeitura de São José dos Campos | no                   |
| santos                | Santos                | https://commons.wikimedia.org/wiki/File:Bras%C3%A3o_do_munic%C3%ADpio_de_Santos,_SP.svg  | CC0           | Henrique3d                        | no                   |
| jundiai               | Jundiaí               | https://commons.wikimedia.org/wiki/File:Bras%C3%A3o_de_Jundia%C3%AD_1..jpg               | Public domain | Prefeitura de Jundiaí             | no                   |
| piracicaba            | Piracicaba            | https://commons.wikimedia.org/wiki/File:Bras%C3%A3o_de_Piracicaba_-_SP.svg               | Public domain | BrCaLeTo                          | no                   |
| bauru                 | Bauru                 | https://commons.wikimedia.org/wiki/File:Bras%C3%A3o_de_Bauru_-_SP.svg                    | Public domain | BrCaLeTo                          | no                   |
| mogi-das-cruzes       | Mogi das Cruzes       | https://commons.wikimedia.org/wiki/File:Bras%C3%A3o_de_Mogi_das_Cruzes_(SP).png          | Public domain | Prefeitura de Mogi das Cruzes     | no                   |
| barueri               | Barueri               | https://commons.wikimedia.org/wiki/File:Brasao-Barueri.png                               | Public domain | not stated on the Commons page    | no                   |

Rules: allowed licenses = public domain (incl. `PD-BrGov`/`PD-simple`/`PD-shape` style tags), CC0, CC BY, CC BY-SA. Any other license, or a missing license tag, blocks the asset (substitute a neutral place icon? no: drop the municipality, keep the rest). CC BY/BY-SA files need visible attribution: if any `attribution` is non-null, render a `<details><summary>Créditos dos brasões</summary>…</details>` under the strip listing them; otherwise render nothing. Use the Commons-provided file as is: no recolor, no crop of the shield, no redraw.

## 5. Funcionalidades (`features.tsx`, `features-tabs.tsx` ported from `platform-tour-tabs.tsx`; screens in `src/components/simulated-screens/`)

Reuse from old-lp (copy files, adapt): `platform-tour-tabs.tsx` (autoplay, pause on hover/focus, 10s resume, swipe, arrow/Home/End keys), `simulated-window.tsx`, `platform-screens.tsx` (`RadarScreen`, `SummaryScreen`, `CalendarScreen`, `DocumentsScreen`, `ManagerOverviewScreen`), `config/simulated-screens.ts`, `lib/stagger-style.ts` (already in repo), `CountUp`. Drop the `PricingScreen`. New screens: `ChecklistScreen`, `ProposalScreen`, `TeamScreen`.

Tabs, in this order (id, label):

1. `radar` Radar de editais
2. `resumo` Resumo do edital
3. `checklist` Checklist de habilitação
4. `prazos` Prazos e certidões
5. `proposta` Proposta
6. `equipe` Equipe

Layout:

- 375: heading, then horizontal tablist (own scroll container, `-mx-4 px-4`, scroll-snap, chips 44px high, no page scroll), then one window below. Swipe on the window switches tab. Description line + 3 bullets under the window.
- 1024/1440: two columns: vertical tablist (6 rows with title + one line) col-span-4, window col-span-8 with `animate` crossfade. Autoplay progress bar under the active row.

DOM order: heading, intro, tablist, tabpanel (window), bullets. `role="tablist"/"tab"/"tabpanel"`, `aria-selected`, `aria-controls`, roving `tabIndex`. All six panels exist in SSR HTML (hidden attr) so the page is readable without JS and indexable; JS only toggles.

Every simulated window: title bar `Exemplo ilustrativo` + footer note `Dados fictícios`. Company in screens is `Empresa Exemplo Ltda`. Never real names.

Copy (`featuresContent`; per tab: `label`, `title`, `description`, `bullets[3]`):

- section eyebrow `Funcionalidades`, title `Uma tela para cada etapa da licitação`, description `Do radar ao envio, tudo com os dados da sua empresa.`
- radar: title `Os editais certos chegam até você`; description `Editais abertos em SP que combinam com o CNPJ da sua empresa, ordenados por aderência.`; bullets `Aderência de 0 a 100, com o motivo`, `Órgão, valor e prazo antes de abrir o edital`, `Aviso diário só com o que é novo`. Note under bullets: `Aderência mostra o quanto o edital combina com o que a sua empresa vende. Não é chance de vitória.`
- resumo: title `O edital resumido, com a página citada`; description `Objeto, habilitação, prazos e riscos em poucos blocos. Cada ponto aponta a página do edital.`; bullets `Gerado por IA, com fonte e data de geração`, `Cada afirmação leva à página de origem`, `Mudou o edital? O resumo avisa que está desatualizado`. (Last bullet is a product commitment: implementer confirms with product, else replace with `Pergunte ao edital e veja a resposta com a página`.)
- checklist: title `O que o edital pede, ao lado do que você tem`; description `Lista de documentos de habilitação com o que está em dia, o que vence e o que falta.`; bullets `Documentos exigidos extraídos do edital`, `Cada item marcado como em dia, vencendo ou faltando`, `A Qore mostra o risco. Quem decide a habilitação é a comissão`.
- prazos: title `Prazos e certidões sem susto`; description `Sessão, esclarecimento e vencimento de certidão no mesmo calendário.`; bullets `Aviso por e-mail antes de cada prazo`, `Certidão perto de vencer aparece antes da disputa`, `Calendário da equipe inteira`.
- proposta: title `A pasta da proposta, pronta para revisar`; description `Documentos e modelos preenchidos com os dados da empresa, reunidos para você conferir e enviar.`; bullets `Modelos preenchidos com o cadastro da empresa`, `Conferência dos documentos que o edital exige`, `Revisão humana antes de exportar`.
- equipe: title `Analista e gestor no mesmo painel`; description `Cada pessoa vê o que precisa, e o gestor acompanha os prazos de todos.`; bullets `Papéis para analista e gestor`, `Convite por e-mail`, `Visão de prazos da equipe`.

Claims discipline: before release the implementer opens `2026-12-09-launch-scope.md` and removes any bullet whose feature is not "Launch" yet (resumo with citation row 12, checklist row 14/15, proposal pack row 20 are Launch; AI-drafted text is "Right-after": not claimed). Owner confirms in preview (open question 3).

States: autoplay running / held by visitor (progress bar hidden) / reduced motion (no autoplay, no progress, no crossfade, tabs still work). Offscreen: autoplay waits for `IntersectionObserver`. Tab hidden (`visibilitychange`): paused. Tab change announces nothing (selected tab is itself announced); panel gets `tabIndex={0}` for keyboard reading.

Motion: window crossfade 220ms opacity (existing keyframes `fade-in`); active row progress `tab-progress` 5s linear (scaleX); internal rows `card-rise` with `staggerStyle`; `CountUp` on KPIs and score chips. All `transform/opacity` only.

## 6. Como funciona (`how-it-works.tsx` edit + `how-it-works-line-animator.tsx` port)

3 steps. Mobile: vertical list with connector line; 1024+: horizontal with line across.
Copy (`howItWorksContent`): eyebrow `Como funciona`, title `Do CNPJ à proposta em três passos`, description `A decisão de participar continua com a sua equipe.`

1. `Informe o CNPJ` / `A Qore descobre o que a sua empresa vende e monta o seu radar.` (why: `Sem formulário longo: o CNPJ é público.`)
2. `Receba o radar` / `Editais abertos em SP que combinam com a empresa, com a aderência de cada um.`
3. `Decida e responda` / `Leia o resumo com a página citada, confira habilitação e prazos e monte a proposta para revisar.`
   Under steps: link-button `Buscar editais agora` (`SearchFocusLink` existing, focuses `#busca`, scrolls to hero).
   Markup `<ol>` with `<li>`; numbers `aria-hidden`. Motion: connector line `grow-x` scroll-driven scaleX (transform-origin left); each step reveals with stagger via animation-range offsets. Fallback: line fully drawn.

## 7. Dados do mercado (`market-data.tsx`, uses `CountUp`)

Rule: no number without a source. Each stat renders `<figure>` with number, description, and `<figcaption>` source. Config requires `source` (label), `sourceUrl` (primary source URL, `https://`) and `checkedOn` (ISO date of verification against the primary source). Implementer verifies each value against the primary source before merge; mismatch = use the primary source's value and update the doc. Values below come from `analise-mercado-licitacoes-2026.md` (2026-04-15, tagged FATO).

Copy:

- eyebrow `Mercado`, title `O maior comprador do Brasil publica tudo em um só lugar`
- description `Desde 30/12/2023 o PNCP é a fonte oficial da divulgação de contratações públicas (Lei 14.133/2021). A Qore lê essa base para você.`
- stats:
  1. value `R$ 1 tri`, label `em contratações homologadas no PNCP em 2025`, source `Fonte: Ministério da Gestão e da Inovação (MGI), PNCP em Números, 2025`
  2. value `12 a 16%`, label `do PIB do Brasil vem das compras públicas`, source `Fonte: MGI e IBGE, estimativa de participação das compras públicas no PIB`
  3. value `R$ 272,6 bi`, label `em 481,7 mil compras feitas com microempresas e empresas de pequeno porte em 2025`, source `Fonte: MGI, 2025`
  4. value `205`, label `sistemas de compras integrados ao PNCP, contra 105 em 2023`, source `Fonte: PNCP`
- closing line: `Os números são nacionais. A Qore cobre os editais do estado de São Paulo.` (stops the reader from reading them as SP-only)
- CTA link: `Ver editais abertos em SP` (SearchFocusLink)

Not used (estimates, not facts): TAM/SAM/SOM, 600 mil fornecedores, 20 mil órgãos, win probability.

Layout: 375 one column (card per stat); 1024 2x2; 1440 1x4. `<dl>`-style semantics via `<figure>`; the number is real text (`CountUp` already renders final value for screen readers and animates an `aria-hidden` overlay).
`CountUp` must handle `R$ 1 tri`, `12 a 16%`, `R$ 272,6 bi`, `205` (decimal comma, range, prefix/suffix): extend `formatCountFrame` and test those four strings.
Motion: count 1400ms ease-out-cubic when 10% in view, once; cards reveal with stagger. Reduced motion: final numbers, no overlay. No JS: final numbers.

## 8. Depoimentos (`testimonials.tsx` + `testimonials-carousel.tsx` client) · placeholder block

Config: `testimonials.ts` exports `{ placeholder: true, items: [...] }`. Rendered only through `PlaceholderGate`. Preview shows a dashed outline and badge `Exemplo: depoimento fictício` on each card (visible, not only a data attribute).

Card anatomy (DOM order): rating `role="img"` name `Nota 5 de 5` (from `accessibleLabels.rating(5)`, stars `aria-hidden`), `<blockquote>` quote, `<figcaption>`: avatar initials (decorative, `aria-hidden`, computed by `getInitials(name)`), name, `role, company`, tenure line `Cliente da Qore há N meses`. Tenure rendered from `tenureMonths` number: `1 mês` singular, else `N meses`.

Carousel (no library): `<div role="group" aria-roledescription="carrossel" aria-label="Depoimentos de clientes">` containing a scroll-snap track (`overflow-x:auto; scroll-snap-type:x mandatory; scrollbar-width:none`) with slides (`role="group" aria-roledescription="slide" aria-label="1 de 6"`). Controls after the track in DOM: Anterior button, dots, Próximo button.

- Per view: 375 = 1 (card 85vw, next peeks); 1024 = 2; 1440 = 3. Pages = ceil(6/perView), computed from CSS-driven `perView` via `matchMedia` in an effect (SSR renders 1; no hydration jump because the track is scroll-based, only dot count changes).
- Arrows: 44px, `aria-label` `Depoimento anterior` / `Próximo depoimento`, `disabled` at the ends (no wrap).
- Dots: each a 44x44 button wrapping an 8px dot, `aria-label` `Ir para o grupo {n} de {total}`, `aria-current="true"` on the active one. Active page derived from `IntersectionObserver` on slides (threshold 0.6).
- Keyboard: arrows and dots are tab stops; the track is `tabIndex={0}` and ArrowLeft/ArrowRight scroll one slide; Home/End first/last. Focus ring visible.
- No autoplay (WCAG 2.2.2). `aria-live="off"`; position changes are not announced; arrows keep their names.
- Motion: `scrollTo({behavior})` smooth, `auto` under reduced motion; cards reveal on enter. No swipe code: native scroll.
- States: 1 item (no controls), 0 items (block not rendered).

Copy: eyebrow `Depoimentos`, title `Quem vende ao governo com a Qore`, description `Equipes de licitação contam o que mudou na rotina.` In production: block absent.

Six example items (all fictional; companies clearly fake; `placeholder` at block level):

1. Mariana Teixeira Ramos · Analista de licitações · Limpeza Modelo Ltda · 8 meses: `Eu abria o PNCP todo dia de manhã e ainda perdia edital. Hoje o radar já mostra o que combina com a empresa e eu só decido o que disputar.`
2. Rogério Alves Pinto · Sócio · Conservadora Exemplo ME · 5 meses: `Tenho três funcionários e nenhum setor de licitação. O resumo com a página citada me poupa a leitura do edital inteiro antes de decidir.`
3. Camila Duarte Nogueira · Gestora comercial · Soluções Exemplo em TI Ltda · 11 meses: `O aviso de certidão perto de vencer já evitou que a gente chegasse no dia da sessão com documento fora do prazo.`
4. Paulo Henrique Meireles · Consultor de licitações · Assessoria Modelo S/S · 6 meses: `Atendo vários CNPJs. Ver os prazos de todos os clientes no mesmo painel acabou com a minha planilha.`
5. Letícia Barros Sampaio · Coordenadora administrativa · Uniformes Exemplo Ind. e Com. Ltda · 3 meses: `A pasta da proposta vem com os documentos reunidos. Eu confiro, ajusto e envio, sem recomeçar do zero a cada edital.`
6. Anderson Cavalcante Lima · Diretor comercial · Papelaria Modelo Ltda · 14 meses: `A gente passou a disputar mais editais porque o radar mostra o motivo de cada aderência. Dá para explicar a escolha para a diretoria.`

## 9. Planos (`plans.tsx`) · placeholder block (QORE-140)

Config `plans.ts`: `{ placeholder: true, plans: [...] }`; whole block hidden in production because names, limits and prices are undecided. Preview shows fake prices `R$ 000/mês` and a banner `Exemplo: valores e limites ainda não definidos`.

Layout: 375 stacked cards, highlighted plan first? No: DOM and visual order Essencial, Profissional, Consultoria (reading order wins; highlight by border/badge `Mais escolhido`, never by reordering). 1024+: 3 columns, equal height; below, one line for large companies.
Card DOM: name, who it is for, price slot, included list (`<ul>`), CTA. Price slot: `priceLabel` string from config (`R$ 000`) + `/mês`; when QORE-140 closes, replace values and flip `placeholder` to false in one commit.

Copy (every plan CTA identical: `Fale com nosso time`, opens the trial dialog with `source="plan"`, `plan="<id>"`):

- eyebrow `Planos`, title `Um plano para o tamanho da sua operação`, description `Peça a licença de teste de 7 dias e veja a Qore com os dados da sua empresa.`
- `essencial` · Essencial · `Para quem está começando a vender ao governo` · `Radar de editais de SP`, `Resumo do edital gerado por IA, com a página citada`, `Aviso de prazos por e-mail`, `Cofre de documentos com aviso de vencimento`
- `profissional` · Profissional · badge `Mais escolhido` · `Para a empresa que disputa editais toda semana` · `Tudo do Essencial`, `Checklist de habilitação por edital`, `Pasta de proposta com modelos preenchidos`, `Equipe com papéis de analista e gestor`
- `consultoria` · Consultoria · `Para quem cuida de vários CNPJs` · `Tudo do Profissional`, `Várias empresas em um só acesso`, `Visão dos prazos de todos os clientes`
- footer line: `Empresa grande ou com necessidades próprias? Fale com nosso time.` (button-link, same dialog)
- under grid: `A licença de teste de 7 dias é liberada pelo nosso time depois do contato.`
  Forbidden words check: no "assine/assinatura". Plan feature lists stay in sync with section 5 and launch scope; success fee is not mentioned (decision "Later").

## 10. App iOS e Android (`app-teaser.tsx`, `phone-mockup.tsx`)

Honest by construction: badges are not links, not buttons, not official store artwork (store guidelines forbid pre-launch use and it would imply availability).
Layout: 375 text then mockup below, centered; 1024+: text left, mockup right.

- Mockup: CSS-drawn phone (rounded frame, notch), screen shows a notification card `Prazo amanhã: sessão do Pregão 12/2026, 10h` and a mini checklist; tag `Exemplo ilustrativo`. No image file. `role="img"` + label `Ilustração do aplicativo da Qore em um celular`.
- Two inert badges (`<span>` with lucide `Apple`/`Smartphone` icon `aria-hidden`): `Em breve na App Store`, `Em breve no Google Play`. Visually muted, `border-dashed`; not focusable; no `aria-disabled` needed as they are not controls.
  Copy: eyebrow `Aplicativo`, title `O aplicativo para iOS e Android está a caminho`, description `Enquanto ele não chega, o painel funciona no navegador do celular e os avisos de prazo chegam por e-mail.`, bullets `Prazos e certidões no bolso`, `Aviso quando um edital novo combina com a empresa`, `Mesmo acesso do painel`. Bullets are future-tense-safe: prefix list with `O que vem:`. Never write "baixe", "disponível" or "já está".
  Motion: phone rises (translateY/opacity) on view; notification card slides in 600ms after (transform/opacity, scroll-driven range, once). Reduced motion: final frame.

## 11. Quem somos (`about.tsx`, `team-card.tsx`)

Mission block ships. Team cards are a placeholder block (`about.ts`: `team: { placeholder: true, items }`).
Copy: eyebrow `Quem somos`, title `Licitação sem complicação para quem vende ao governo`, mission `A Qore existe para que a pequena e a média empresa disputem editais com a mesma clareza de quem tem um departamento de licitações. Lemos o PNCP, mostramos o que importa e deixamos a decisão com você.`
Values (3, `<ul>`): `Clareza antes de volume` / `Mostramos o que muda a sua decisão, não tudo o que existe.`; `Fonte sempre citada` / `Todo resumo aponta a página do edital e a data em que foi gerado.`; `A decisão é sua` / `A Qore informa riscos. Quem decide a habilitação é a comissão de contratação.`
Team cards (preview only): 4 cards, initials avatar (no photo files), `Nome Exemplo 1..4`, `Cargo de exemplo`, one-line bio `Texto de exemplo sobre a pessoa.`; badge `Exemplo: pessoa fictícia`. Production: team grid absent, mission+values remain. Real photos need consent (LGPD) and QORE-49.
Layout: 375 stacked; 1024 mission left, values right, team grid 4 columns below (2 at 375... 1 col at 375, 2 at 640, 4 at 1024).

## 12. FAQ (`faq.tsx` edit, `config/faq.ts`)

Existing 5 items stay. Add (also feed JSON-LD via `faqItems`):

- `Como funciona a licença de teste de 7 dias?` / `Você conta o porte da empresa e quantas licitações disputa por mês. Nosso time libera a licença de teste de 7 dias e acompanha os primeiros passos, em horário comercial.`
- `A Qore garante a habilitação da minha empresa?` / `Não. A Qore mostra os documentos que o edital exige e os riscos que encontra, como uma certidão perto de vencer. Quem decide a habilitação é a comissão de contratação.`
- `O resumo do edital é feito por IA?` / `Sim. Todo resumo mostra que foi gerado por IA, a fonte (o edital, com a página) e a data de geração. Confira o edital antes de decidir.`
- `A Qore cobre outros estados?` / `Hoje a cobertura é o estado de São Paulo.`
- `Existe aplicativo para celular?` / `O aplicativo para iOS e Android está em desenvolvimento. O painel já funciona no navegador do celular.`
  Update `Por que só São Paulo?` unchanged. `faqContent.contactLabel` becomes `Fale com nosso time` (opens dialog).
  Behavior: existing `<details>`/accordion with `faq-open` animation; keep.

## 13. CTA final + formulário de licença (`end-cta.tsx` edit, `trial-form.tsx`, `trial-dialog.tsx`, `trial-button.tsx`)

Layout: 375 copy then form; 1024: copy col-span-5 (title, 3 reasons) + form card col-span-7. Secondary line: `Prefere buscar primeiro?` link to hero (`SearchFocusLink`).
Copy (`endCtaContent`): title `Qual edital está aberto para a sua empresa hoje?`, body `Peça a licença de teste de 7 dias e veja a Qore com os dados da sua empresa.`, reasons `Radar montado a partir do CNPJ`, `Resumo com a página citada`, `Prazos e certidões no mesmo lugar`, note `A licença de teste de 7 dias é liberada pelo nosso time.`

### Form: Netlify name `licenca-teste`

Constants in `src/lib/trial-form.ts` (mirror `src/lib/contact-form.ts` and `src/lib/tender-access.ts`): `TRIAL_FORM_NAME = "licenca-teste"`, `TRIAL_FORM_FIELDS`, `validateTrialForm`, `encodeTrialSubmission`, `submitTrial`. Reuse `src/lib/phone.ts` (mask must accept paste), `src/lib/spreadsheet-safe.ts`, `companySizes`, `monthlyTenderRanges` from `config/contact-form.ts`. Hidden static twin `<form name="licenca-teste" data-netlify="true" netlify-honeypot="bot-field" hidden>` generated from `TRIAL_FORM_FIELDS` in `footer.tsx` next to the `acesso` twin (line 17), because the dialog form renders client-side only.

| field                | name             | required           | control                    | why we ask (helper under field)                                                                                              |
| -------------------- | ---------------- | ------------------ | -------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Nome                 | `name`           | yes                | text `autoComplete=name`   | `Para o time saber com quem falar.`                                                                                          |
| E-mail corporativo   | `email`          | yes                | email `autoComplete=email` | `Para enviar o acesso da licença de teste.`                                                                                  |
| Telefone ou WhatsApp | `phone`          | no (` (opcional)`) | tel, mask, paste allowed   | `Se preferir que o time retorne pelo WhatsApp.`                                                                              |
| Empresa ou CNPJ      | `company`        | yes                | text                       | `Para preparar o radar da sua empresa.`                                                                                      |
| Porte da empresa     | `companySize`    | yes                | select (16px)              | `Para indicar o plano certo.`                                                                                                |
| Licitações por mês   | `monthlyTenders` | yes                | select                     | `Para dimensionar a licença de teste.`                                                                                       |
| Plano de interesse   | `plan`           | hidden             | `essencial                 | profissional                                                                                                                 | consultoria | nao-informado` | set by plan CTA |
| Origem               | `source`         | hidden             | `header                    | hero                                                                                                                         | plan        | about          | faq             | end | footer` | which button opened it |
| Consentimento        | `consent`        | yes                | checkbox                   | `Autorizo a Qore a usar meus dados para liberar e acompanhar a licença de teste, conforme a Política de Privacidade.` (link) |
| anti-spam            | `bot-field`      | honeypot           |                            |                                                                                                                              |
| `form-name`          | hidden           |                    |                            |                                                                                                                              |

Dropped vs `/contato/`: cargo and free message (less friction; qualification stays by porte + volume).

Validation: on `blur` per field, on submit all; error text under the field, associated by `aria-describedby`, `aria-invalid`; on submit failure focus goes to first invalid field; summary `Revise os campos destacados.` (existing copy). Field font 16px, targets 44px.

Errors (fixed text, never server text): `Digite o seu nome.`, `Digite um e-mail válido.`, `Digite o telefone com DDD.`, `Digite o nome da empresa ou o CNPJ.`, `Selecione o porte da empresa.`, `Selecione quantas licitações por mês.`, `Marque a autorização para continuar.`
Submit states: idle `Pedir licença de teste` / submitting `Enviando…` (button disabled, `aria-busy`, form stays) / success / error.

- Success (inline and dialog): form replaced by panel, focus moves to its heading (`tabIndex={-1}`), `role="status"`: title `Pedido recebido.`, body `Um especialista da Qore entra em contato em horário comercial para liberar a sua licença de teste de 7 dias.`, button (dialog) `Fechar`, link `Voltar para a busca`.
- Error (network, 4xx/5xx, offline): banner `role="alert"` above the button: `Não conseguimos enviar agora. Seus dados continuam aqui. Tente de novo em instantes.` + button label back to `Pedir licença de teste`; typed values preserved; first retry focuses the button. Submit double-click blocked while submitting.
- Disabled/no-permission: not applicable (public form); declared.
- Empty: not applicable.

### Dialog

`TrialButton` (client, props `source`, `plan?`, `variant`, `className`, `children`) lazy-loads `TrialDialog` on first click, same pattern as `src/components/sections/gate-button.tsx` and `access-gate.tsx` (Radix `dialog.tsx`). Does not navigate, so search query/results (`search-session.ts`) survive.

- Focus in: first field (`name`). Focus out: Radix returns focus to the triggering button. Esc closes; if the form is dirty, Esc/overlay closes anyway but values are kept in memory for the page session (`sessionStorage` key `trial-draft`, cleared on success) so reopening restores them. Never persist consent.
- 375: bottom sheet (`dialog-in`/`sheet-in`), `max-h-[100dvh]`, inner scroll, footer button respects `env(safe-area-inset-bottom)`. 640+: centered, width `sm:max-w-lg` (prefixed, kit default `sm:max-w-sm` would win otherwise).
- Name: `DialogTitle` `Fale com nosso time`; `DialogDescription` `Conte o porte da empresa e quantas licitações disputa por mês. Nosso time libera a sua licença de teste de 7 dias em horário comercial.`

## 14. Footer (`footer.tsx` edit)

Keep legal line, links (`Falar com a gente` -> `/contato/`, `Política de Privacidade`), slogan, coverage line. Add: `A Qore informa riscos e prazos. A decisão de habilitação é da comissão de contratação.` and hidden Netlify twins (`acesso`, `licenca-teste`). `Fale com a gente` stays a link to `/contato/` (works without JS).

## 15. Motion system (`src/app/globals.css`)

Tokens: `--ease-out-expo` (exists), `--reveal-distance: 24px`, `--duration-reveal: 700ms`. New keyframes: `reveal-up` (opacity 0 -> 1, translateY(var(--reveal-distance)) -> 0), `grow-x` (scaleX 0 -> 1), `marquee`, `notify-in`. Only `opacity` and `transform`. All new motion lives inside `@media (prefers-reduced-motion: no-preference)`; the existing global reduce rule stays as safety.

```css
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .reveal {
      animation: reveal-up linear both;
      animation-timeline: view();
      animation-range: entry calc(var(--reveal-index, 0) * 4%) entry
        calc(35% + var(--reveal-index, 0) * 4%);
    }
  }
  @supports not (animation-timeline: view()) {
    .reveal-enabled .reveal[data-reveal]:not([data-revealed]) {
      opacity: 0;
      transform: translateY(var(--reveal-distance));
    }
    .reveal[data-reveal] {
      transition:
        opacity var(--duration-reveal) var(--ease-out-expo),
        transform var(--duration-reveal) var(--ease-out-expo);
    }
  }
}
```

Support matrix: Chromium/Edge: native view timelines. Safari/Firefox without support: existing `RevealObserver` (`src/components/layout/reveal-observer.tsx`) adds `reveal-enabled` after mount and `data-revealed` on enter, so SSR HTML is always fully visible (no hidden content without JS, no CLS: transform/opacity only). Above-the-fold content never carries `.reveal`.

Per element:

| Element                | Motion                                  | Duration      | Trigger             | Reduced motion         |
| ---------------------- | --------------------------------------- | ------------- | ------------------- | ---------------------- |
| Hero text              | `hero-enter` stagger 0/80/160           | 600ms         | load                | static                 |
| Hero visual            | enter + clause highlight + summary rows | 900ms         | load +240ms         | final state            |
| Brasões                | marquee translateX                      | 70s loop      | load                | static wrapped grid    |
| Section headings/cards | `reveal-up`                             | scroll-driven | view                | static                 |
| Features window        | crossfade; progress scaleX              | 220ms; 5s     | tab change/autoplay | none; no autoplay      |
| Screen rows            | `card-rise` stagger 50ms                | 280ms         | tab change          | none                   |
| How-it-works line      | `grow-x`                                | scroll-driven | view                | fully drawn            |
| Market numbers         | `CountUp`                               | 1400ms        | 10% in view, once   | final text             |
| Plans                  | `reveal-up` stagger                     | scroll-driven | view                | static                 |
| Testimonials           | scroll snap smooth                      | native        | user                | `scroll-behavior:auto` |
| Phone + notification   | rise; `notify-in` +600ms                | 700/500ms     | view, once          | final                  |
| Dialog                 | existing `sheet-in`/`dialog-in`         | 240ms         | open                | none                   |

Performance (repo budget: lhci mobile performance >= 0.96, others 1.0): no new dependency; client islands only for search, tabs, carousel, marquee toggle, trial dialog/form, `CountUp`, `RevealObserver`; `TrialDialog` loaded on demand; every section after the hero gets `content-visibility: auto; contain-intrinsic-size: auto 600px`; brasões `loading="lazy"` with explicit width/height (no CLS); hero visual is CSS/HTML (no image); total new JS target <= 15 KB gzip over the 0.2.0 baseline (implementer measures `out/_next/static` before/after); `font-display` unchanged. If lhci drops below 0.96, cut order: hero animator, then autoplay, then marquee duplicate track images.

## 16. Config files (all copy here, none in components)

- `src/config/home-content.ts`: `headerCopy` (+`contactTeam: "Fale com nosso time"`), `heroContent`, `howItWorksContent`, `endCtaContent`, `footerContent`.
- `src/config/coverage.ts`: `coverageContent`, `coverageMunicipalities: { slug, name, src, width, height, source, license, attribution }[]` (not a placeholder block).
- `src/config/features.ts`: `featuresContent`, `featureTabs`; data of simulated screens in `src/config/simulated-screens.ts` (ported).
- `src/config/market-data.ts`: `marketContent`, `marketStats: { value, label, source, sourceUrl, checkedOn }[]`.
- `src/config/testimonials.ts`: `testimonialsContent`, `testimonials: PlaceholderBlock<Testimonial>` with `Testimonial = { quote, name, role, company, tenureMonths, rating: 5 }`.
- `src/config/plans.ts`: `plansContent`, `plans: PlaceholderBlock<Plan>`.
- `src/config/app-teaser.ts`, `src/config/about.ts` (`team: PlaceholderBlock<TeamMember>`).
- `src/config/trial-form.ts`: copy, labels, errors, helpers, success/error texts (reuse `contact-form.ts` option lists).
- `src/config/faq.ts` (edit), `src/config/accessible-labels.ts` (add `heroVisual`, `coverageStrip`, `marqueeToggle.{pause,resume}`, `rating(n)`, `carousel.*`, `featureTabs`, `phoneMockup`). The existing test that bans literal `aria-label`/`sr-only` in components applies.
- `src/config/placeholders.ts`: see section 17.
- `src/types/index.ts`: `PlaceholderBlock<T> = { placeholder: boolean; items: readonly T[] }` (plans use `items` too), `Testimonial`, `Plan`, `TeamMember`, `MarketStat`, `CoverageMunicipality`, `FeatureTab`.

## 17. Placeholder guard

Flag: `placeholder: true` on the block (never per item, so a block is either all example or all real).

`src/config/placeholders.ts`:

- `arePlaceholdersEnabled(env = process.env): boolean` = `env.NEXT_PUBLIC_SHOW_PLACEHOLDERS === "true"`.
- `assertPlaceholderPolicy(env = process.env): void` throws `Error("NEXT_PUBLIC_SHOW_PLACEHOLDERS=true is not allowed on a production deploy")` when placeholders are enabled and `env.CONTEXT === "production"` (Netlify sets `CONTEXT` to `production`, `deploy-preview` or `branch-deploy`) or `env.NODE_ENV === "production" && env.NEXT_PUBLIC_SITE_URL` resolves to the canonical production URL. Called at the top of `next.config.ts` so `pnpm build` fails before emitting anything.
- `resolveBlock<T>(block: PlaceholderBlock<T>): readonly T[] | null`: returns `null` when `block.placeholder && !arePlaceholdersEnabled()`, otherwise `block.items`.
- `PlaceholderGate` (server component, `src/components/layout/placeholder-gate.tsx`): `({ block, children: (items) => ReactNode })`; renders `null` when `resolveBlock` is `null`; otherwise wraps children in `<div data-placeholder="true" class="placeholder-frame">` plus a visible `Conteúdo de exemplo: não aparece no site publicado` bar.
- Home composition omits the section wrapper too when the block is hidden (no empty heading, no dead anchor, and `#depoimentos`/`#planos` are not linked anywhere without the block).

Build-output guard (`pnpm test:export`, runs after `pnpm build` with `CONTEXT=production` set in CI): scans `out/**/*.html` and fails if any contains `data-placeholder`, or any string from a `placeholder: true` block (quotes, names, companies, plan names, fake prices, team names), or the `Exemplo:` badge text.

Config invariant (unit): a block with `placeholder: false` fails if any text matches `/exemplo|modelo ltda|nome exemplo|r\$ 000|lorem/i`, or any asset path under `/placeholders/`.

README go-live checklist gains: `- [ ] Depoimentos, planos e equipe: trocar o conteúdo de exemplo e virar placeholder: false (QORE-49, QORE-140).`

Related gap (not in scope, flagged): the README says an empty `siteConfig.legal` "blocks go-live", but nothing in code enforces it (`src/lib/legal.ts` only drives the footer and privacy page). Proposal: extend the same `assertPlaceholderPolicy` with an `isLegalIdentityComplete(siteConfig.legal)` check on `CONTEXT=production`. Needs owner OK (open question 4).

## 18. Page composition (`src/app/page.tsx`)

```
<Header/>  (layout or page)
<main id="conteudo" tabIndex={-1}>
  JSON-LD (FAQ)
  <Hero/>
  <CoverageMarquee/>
  <Features/>
  <HowItWorks/>
  <MarketData/>
  <PlaceholderGate block={testimonials}> <Testimonials/> </PlaceholderGate>
  <PlaceholderGate block={plans}> <Plans/> </PlaceholderGate>
  <AppTeaser/>
  <About/>   (team grid inside its own PlaceholderGate)
  <Faq/>
  <EndCta/>
</main>
<RevealObserver/>
```

## 19. Reuse vs new

| File                                                                                              | Action                 | From                                                     |
| ------------------------------------------------------------------------------------------------- | ---------------------- | -------------------------------------------------------- |
| `components/sections/hero.tsx`                                                                    | edit                   | grid + CTA row                                           |
| `components/sections/hero-visual.tsx`, `hero-visual-animator.tsx`                                 | new (port)             | old `hero-split-view*.tsx`                               |
| `components/motion/count-up.tsx`, `lib/count-frame.ts`, `hooks/use-near-viewport.ts`              | new (port)             | old-lp                                                   |
| `components/simulated-screens/{simulated-window,platform-screens}.tsx`                            | new (port + 3 screens) | old-lp                                                   |
| `components/sections/features.tsx`, `features-tabs.tsx`                                           | new (port)             | old `platform-tour*.tsx`                                 |
| `components/sections/how-it-works.tsx`, `how-it-works-line-animator.tsx`                          | edit + port            | old-lp                                                   |
| `components/sections/coverage-marquee.tsx`, `marquee-toggle.tsx`                                  | new                    | Virtia `client-wall.tsx` `Track` idea                    |
| `components/sections/market-data.tsx`                                                             | new                    |                                                          |
| `components/sections/testimonials.tsx`, `testimonials-carousel.tsx`, `rating-stars.tsx`           | new                    |                                                          |
| `components/sections/plans.tsx`                                                                   | new                    |                                                          |
| `components/sections/app-teaser.tsx`, `phone-mockup.tsx`                                          | new                    |                                                          |
| `components/sections/about.tsx`, `team-card.tsx`                                                  | new                    |                                                          |
| `components/layout/placeholder-gate.tsx`                                                          | new                    |                                                          |
| `components/sections/trial-form.tsx`, `trial-dialog.tsx`, `trial-button.tsx`                      | new                    | `contact-form.tsx`, `gate-button.tsx`, `access-gate.tsx` |
| `components/sections/header.tsx`, `end-cta.tsx`, `faq.tsx`, `footer.tsx`, `search-focus-link.tsx` | edit                   |                                                          |
| `lib/trial-form.ts`                                                                               | new                    | `lib/contact-form.ts`                                    |
| `app/globals.css`                                                                                 | edit                   | motion section 15                                        |
| `next.config.ts`                                                                                  | edit                   | `assertPlaceholderPolicy`                                |
| `public/brands/prefeituras/*` + `CREDITS.md`                                                      | new                    | Wikimedia Commons                                        |

Cross-feature imports are not a concern (flat repo), but sections must not import from each other: shared pieces live in `components/ui`, `components/motion`, `components/layout`, `lib`.

## 20. Tests for the implementer (vitest, `__tests__` next to code; TDD, coverage >= 91%)

Placeholder guard

1. `assertPlaceholderPolicy` throws for `{NEXT_PUBLIC_SHOW_PLACEHOLDERS:"true", CONTEXT:"production"}`; passes for `deploy-preview`, for unset flag, and for `false`.
2. `resolveBlock` returns `null` for `placeholder:true` without flag, items with flag, items when `placeholder:false`.
3. Home render without flag: no `data-placeholder`, no testimonial/plan/team strings, no `#depoimentos`/`#planos`.
4. Home render with flag: all three blocks present, each with the visible example badge.
5. Config invariant tests from section 17 (`placeholder:false` blocks free of fake markers).
6. `test:export` scanner (script + unit test over a fixture html) fails on `data-placeholder` and on fake strings.

Sections 7. Page order of `<h2>` ids equals section 1 (production set and preview set); one `<h1>`; every section has `aria-labelledby` resolving to a heading. 8. Hero: search field still `id="busca"`; secondary CTA opens the dialog; visual not focusable; `Aderência` label, never "chance". 9. Coverage: 15 `<img>` with `alt="Brasão de {município}"` in track A, track B `aria-hidden`, `alt=""`; every `src` file exists and has non-empty license in `coverage.ts` and a row in `CREDITS.md`; license allowlist; weight budget <= 120 KB total; no "cliente" word in the block; toggle sets `data-paused` and `aria-pressed`; reduced motion hides toggle and track B (class/CSS assertion). 10. Features: tablist roles/aria, roving tabindex, arrows/Home/End, six panels in SSR HTML, autoplay paused on hover/focus/hidden tab/reduced motion, "Exemplo ilustrativo" on every window, AI label (`gerado por IA`, `Fonte`, `<time dateTime>`) on summary screen. 11. Market: each stat has `source`, `https` `sourceUrl`, `checkedOn` ISO date; rendered figcaption equals config; `formatCountFrame` handles `R$ 1 tri`, `12 a 16%`, `R$ 272,6 bi`, `205`; final text present without JS; no number without caption. 12. Testimonials: rating `role="img"` named `Nota 5 de 5`; initials helper; tenure singular/plural; prev disabled at start, next at end; dots have name, 44px class, `aria-current`; ArrowLeft/Right on track; no autoplay timer set. 13. Plans: every CTA text is exactly `Fale com nosso time`; price slots from config; DOM order Essencial, Profissional, Consultoria; no forbidden term. 14. App: badges are not `<a>`/`<button>`, text contains `Em breve`; no "baixe/disponível". 15. About: mission rendered in production; team grid absent without flag. 16. FAQ: new items present, JSON-LD contains them. 17. Header: state A three controls, state B only `Fale com nosso time`; 375 has no `Criar conta`. 18. `tests/forbidden-terms.ts` run over the whole home: no `piloto`, `assine`, `assinar`, `assinatura`, `habilitada`, `inabilitada`, `chance de vitória`.

Trial form 19. Validation on blur, error ids in `aria-describedby`, first invalid field focused on submit. 20. Phone mask accepts paste. 21. Submit posts urlencoded with `form-name=licenca-teste`, `plan`, `source`, `consent`; honeypot filled = silently success without request (as contact form). 22. Failure paths (network error, 500, offline): fixed text shown, no response text rendered, values kept, button re-enabled; double submit blocked. 23. Success: heading focused, `role="status"`, `sessionStorage` draft cleared; consent never stored. 24. Dialog: focus to `name` on open, returns to trigger on close, Esc closes, draft restored on reopen. 25. Static twin: footer hidden form field names equal `TRIAL_FORM_FIELDS`.

Motion and layout (Playwright/e2e if the repo has it, else asserted by class tests) 26. 375/1024/1440: no horizontal page scroll (`scrollWidth <= clientWidth`), interactive targets >= 44px, form inputs >= 16px, `expectNoClipped`. 27. Reduced motion emulation: no running animations (`document.getAnimations()` empty), marquee static grid, numbers final. 28. `lhci`: mobile performance >= 0.96, accessibility/best-practices/SEO 1.0. 29. Reveal fallback: with `animation-timeline` unsupported, SSR HTML visible without JS; elements below the fold get `data-reveal` only after mount.

## 21. UX merge-blocking checklist

- [ ] Production build with `CONTEXT=production` shows no testimonial, plan price, team name or fake string (`test:export` green) and fails when the flag is on.
- [ ] Brasões block says coverage, never "clientes"; every asset has license row; attribution rendered when required.
- [ ] Every market number has a visible source and a verified `sourceUrl`.
- [ ] Every AI-generated sample shows "gerado por IA", source and generation date; every simulated screen says "Exemplo ilustrativo".
- [ ] No claim that a company is or will be habilitada/inabilitada; aderência is never called chance.
- [ ] App badges are inert, say "Em breve", and use no store artwork.
- [ ] One primary CTA per viewport; all "Fale com nosso time" open the dialog and do not navigate; search state survives.
- [ ] Trial form: fixed error copy, values preserved on failure, focus rules, 16px fields, `100dvh` + safe-area on mobile.
- [ ] Carousels have no autoplay; marquee has a pause control; everything keyboard-operable with visible focus ring.
- [ ] Contrast: tokens in use pass (primary `#047857` on white 5.5:1, `muted-foreground` `#475569` on `#f8f9ff` 7.2:1, computed); any new color pair is computed before merge.
- [ ] DOM order equals visual order; no `order-*`.
- [ ] Reduced motion verified; Lighthouse mobile >= 0.96.

## 22. Bugs and gaps found in passing

- `README.md:258` and `.claude/CLAUDE.md`: `siteConfig.legal` empty "blocks go-live" is a checklist item, not code (`src/lib/legal.ts` only drives UI). Proposed enforcement in section 17.
- `src/components/sections/hero.tsx:11`: `max-w-3xl` container will need to widen for the hero grid.
- `src/config/home-content.ts:3-7`: `requestAccess: "Receber acesso"` collides with the new header label in state B; replaced by `contactTeam`.
- Old home claim "proposta cerca de 80% pronta" (old `heroContent`) has no proof; not reused.
- Old `contactContent.title` "Veja as licitações abertas..." is not reused; `/contato/` keeps current copy (`contactContent` in `home-content.ts:48`).

## 23. Open questions (owner)

1. Brasões: confirm using official municipal symbols as coverage decoration is acceptable beyond their Commons license (symbols may carry municipal use rules). Implementer records licenses; owner decides on any file with an unclear tag.
2. Plans: three tiers (Essencial, Profissional, Consultoria) and their feature split are a proposal from `mvp-pricing-strategy.md` simplified; confirm or wait for QORE-140. Success fee is not shown.
3. Features: confirm each bullet is live at LP release (resumo with page citation, checklist, proposal pack). Anything not live is cut, not softened.
4. Enforce `siteConfig.legal` in the same build guard?
5. Privacy policy must name the trial form data (name, e-mail, phone, company/CNPJ, porte, volume) and its purpose: needs `privacy.ts` update and legal review.
6. Team: real names, roles and photos need written consent (QORE-49).
7. Is the 7-day trial really charge-free and card-free? The copy deliberately does not say; add it only once confirmed.
