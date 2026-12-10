# QORE-235 Tender search journey: information architecture

Status: proposal (IA only; design, UX and code come after).
Primary task of the LP, one sentence: "find a tender that fits my company and start tracking it in the panel".
The LP is the front door of the panel: every CTA leads into the panel journey. Anything that does not serve that sentence is cut, moved below the fold, or removed.

Copy constraints (qore-lp `.claude/CLAUDE.md`, `tests/forbidden-terms.ts`): present tense; never "piloto", "assine/assinar/assinatura"; "a Qore" is feminine. `Criar conta` / `Entrar` are account verbs, not subscription verbs. Open for `po`: whether "liberando acessos" (state B) conflicts with the "produto em operação" line.

## 0. Diagnosis (counted, current LP)

- `src/app/page.tsx:28-35`: 7 sections + sticky mobile CTA bar. Hero, CnpjRadar, HowItWorks, PlatformTour, Audience, Faq, Contact.
- 3 competing primary actions in the first scroll zone (hero CTA, CNPJ radar, contact form); the main exit is a contact form, a dead end for someone who wants to use the product.
- No path for a returning user to the panel.
- CNPJ radar is the only block that answers "is there a tender for me?", but it demands a document before showing value. Free-text search asks for nothing.
- Panel: `/signup`, `/verify-email`, `/signin` are public (`src/middleware.ts` matcher excludes them); tender detail is `/tenders/detail?id=` (`src/app/(admin)/tenders/detail/page.tsx:8`, query param).

## 1. Persistent header (all LP pages)

| Element                                                                                                                                                                                                                                                                  | State A (panel reachable)           | State B (not reachable, today)                                         |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------- | ---------------------------------------------------------------------- |
| Logo                                                                                                                                                                                                                                                                     | to `/`                              | to `/`                                                                 |
| Secondary text link                                                                                                                                                                                                                                                      | `Entrar` -> `<APP_URL>/signin`      | none (a link that goes nowhere is a lie)                               |
| Primary button                                                                                                                                                                                                                                                           | `Criar conta` -> `<APP_URL>/signup` | `Receber acesso` -> opens the same gate dialog (step 4) with no tender |
| Mobile 375px: logo + `Entrar` + `Criar conta` stay visible in one row (no hamburger for these two); remaining nav links (none required) go under a menu. Header nav items other than these are cut: no "Como funciona / FAQ / Contato" anchors; one primary action only. |

## 2. CTA hierarchy (one primary per viewport)

| Place                                                                                                                                                                                                                                                                                                                                    | Primary                                             | Secondary     | Goes to                                   |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | ------------- | ----------------------------------------- |
| Header (always)                                                                                                                                                                                                                                                                                                                          | `Criar conta` (B: `Receber acesso`)                 | `Entrar`      | panel signup / signin, no tender attached |
| Hero                                                                                                                                                                                                                                                                                                                                     | `Buscar editais`                                    | example chips | results in place (`/?q=`)                 |
| Results card                                                                                                                                                                                                                                                                                                                             | `Ver edital`                                        | none          | `/edital/?id=`                            |
| Tender preview                                                                                                                                                                                                                                                                                                                           | `Acompanhar este edital`                            | `Ver no PNCP` | gate -> signup with `next`                |
| End of page (after FAQ)                                                                                                                                                                                                                                                                                                                  | `Buscar editais` (scrolls to and focuses the field) | `Criar conta` | search, then panel                        |
| Footer                                                                                                                                                                                                                                                                                                                                   | `Falar com a gente` (text link)                     |               | `/contato/`                               |
| Contact form: **leaves the home page** and lives only at `/contato/` behind the footer link, for questions (not the conversion goal). Qualification by porte and volume (today's form) moves to the panel company profile (step 7), where it is data the product uses. Keep the Netlify Form there; it is no longer a CTA anywhere else. |

## 3. Journey map

| #                                                                                        | Step                | Route                                                             | Section / page name                       | Primary action                   | Secondary action                                          | NOT on the screen                                                       |
| ---------------------------------------------------------------------------------------- | ------------------- | ----------------------------------------------------------------- | ----------------------------------------- | -------------------------------- | --------------------------------------------------------- | ----------------------------------------------------------------------- |
| 1                                                                                        | Landing             | `/`                                                               | Hero "Busca de editais"                   | `Buscar editais`                 | chips: `uniforme escolar`, `limpeza`, `software`, `obras` | KPI strip, fake numbers, logos, platform tour, contact form, CNPJ field |
| 2                                                                                        | Results             | `/?q=<text>` (same page; shareable)                               | List "Editais abertos em SP"              | `Ver edital` (whole card)        | `Refinar busca` (focuses field)                           | filter panel, sort menu, page numbers, map                              |
| 3                                                                                        | Tender preview      | `/edital/?id=<numero_controle_pncp>` (query param, static export) | Page "Edital"                             | `Acompanhar este edital`         | `Ver no PNCP` (external, `item_url`)                      | requirements checklist, documents, score, similar tenders               |
| 4                                                                                        | Gate                | dialog on step 3, no route change; mobile: bottom sheet           | see section 5                             | see section 5                    | `Já tenho conta` (A only)                                 | social login, password rule wall, company data, plan, phone             |
| 5                                                                                        | E-mail wait         | panel `/verify-email` (B: in-dialog confirmation)                 | "Confirme seu e-mail"                     | `Abrir meu e-mail`               | `Reenviar e-mail` (after 30 s)                            | marketing, tour, forms                                                  |
| 6                                                                                        | First panel landing | panel `/tenders/detail?id=<id>`                                   | "Edital" (same name as step 3)            | `Acompanhar prazos deste edital` | `Voltar para a busca`                                     | wizard before the tender, dashboard, KPIs                               |
| 7                                                                                        | Company profile     | panel `/onboarding` (reordered) + invitation on `/tenders`        | Banner "Complete o perfil da sua empresa" | `Preencher agora`                | `Depois`                                                  | blocking modal, "40% completo" guilt, required fields beyond CNPJ       |
| Returning user path: header `Entrar` -> `/signin` -> panel (1 click from any LP screen). |

### 3.1 Details

**1 Landing.** Order: header, hero with one field, chips, "Como funciona" in 3 lines (`Busque`, `Escolha um edital`, `Acompanhe os prazos`), Audience (one short block), FAQ, end-of-page CTA, footer. Headline: `Encontre editais abertos para a sua empresa`. Sub: `Busca nos editais publicados no PNCP. Sem cadastro.` Placeholder: `O que a sua empresa vende? Ex.: uniforme escolar`.

**2 Results.** PNCP: `status=recebendo_proposta`, `ufs=SP`, `ordenacao=-data`, `tam_pagina=10`. No filters (Hick: each is a decision before the visitor saw value). Header: `10 editais abertos em SP para "uniforme escolar"` (SP stated: coverage, not hidden).
Card order (what, who buys, how big, how long I have): 1) object (`description`, 2 lines; `title` goes to preview), 2) `orgao_nome` · `municipio_nome`, 3) `valor_global` (`R$ 1,2 mi`; `Valor não divulgado` if null), 4) chip `Propostas até 18/12 · faltam 8 dias` from `data_fim_vigencia` (amber under 3 days). Hidden: modalidade (preview), `numero_controle_pncp`, UASG.

- Zero: `Nenhum edital aberto em SP para "<texto>".` + `Tente um termo mais geral, como "limpeza" ou "material de escritório".` + chips; action `Limpar busca`.
- Error: `Não conseguimos consultar o PNCP agora.` + `Tentar de novo` + `Ver no portal do PNCP`.
- Loading: 3 skeleton cards. More: `Ver mais 10 editais`, max 30, then `Refine o termo para ver outros`.

**3 Preview (free vs gated).**

| Free                                                                 | Gated (one card with one action, teaser only, never mocked values)                                        |
| -------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Object, órgão, município, modalidade, valor, deadline, `Ver no PNCP` | `Documentos de habilitação exigidos`, `Sua empresa está apta?` (needs CNPJ), `Aviso de prazos por e-mail` |

**6 First landing.** `src/middleware.ts`/onboarding redirect must not preempt a `next` tender (for `front`). Tender is auto-added to the user's list; toast `Edital adicionado. Avisaremos sobre os prazos.` Then, below it, one invitation card (step 7).

**7 Company profile, now or later.** Invitation: one card on the tender screen, then one banner on `/tenders`; never a modal. Text `Complete o perfil da sua empresa para saber se você está apto a este edital.` Required: CNPJ only (validated server side, unlocks aptitude). Optional: CNAE, porte, volume de licitações por mês, certidões. "Later" = server flag `profileInviteDismissedAt`; resurfaces (a) inline on a tender where aptitude needs it: `Informe o CNPJ para ver se você está apto`, (b) when a tracked deadline is under 5 days. One banner at a time, never blocking.

## 4. Gate copy in both states

|                                                                                                                                                                                                                                                                          | A: panel reachable                                   | B: not reachable (today)                                                                              |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Title                                                                                                                                                                                                                                                                    | `Crie sua conta para acompanhar`                     | `Receba o acesso com este edital`                                                                     |
| Sub                                                                                                                                                                                                                                                                      | `Leva 1 minuto. Você volta direto para este edital.` | `Estamos liberando acessos por ordem de chegada. Deixe seu e-mail e guardamos este edital para você.` |
| Fields                                                                                                                                                                                                                                                                   | `E-mail`, `Senha`                                    | `E-mail`                                                                                              |
| Button                                                                                                                                                                                                                                                                   | `Criar conta e acompanhar`                           | `Quero acesso e este edital`                                                                          |
| Result                                                                                                                                                                                                                                                                   | redirect to panel `/signup?next=`                    | in-dialog `Pronto. Avisamos em <email> quando seu acesso for liberado.` + `Voltar para a busca`       |
| Recap line at the top of the dialog: the chosen tender title (account is a means). Terms line: `Ao continuar, você aceita os Termos e a Política de Privacidade.` State B never says "conta criada" or "acompanhando". Switch: `NEXT_PUBLIC_APP_URL` set = A, unset = B. |

## 5. How the tender travels

Identifier: `numero_controle_pncp`, URL-encoded (contains `/`).

| Hop                                                                                                                                                                                                                                           | Carrier                                                                                                                                                                                        |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| LP results -> preview                                                                                                                                                                                                                         | `/edital/?id=<id>`                                                                                                                                                                             |
| Preview -> signup                                                                                                                                                                                                                             | `<APP_URL>/signup?next=%2Ftenders%2Fdetail%3Fid%3D<id>`                                                                                                                                        |
| Signup -> verify                                                                                                                                                                                                                              | `next` embedded in the verification e-mail link and `/verify-email?next=` (needs `qore-api` to accept and echo it; only relative paths starting `/tenders/detail`, open-redirect guard; `sec`) |
| Verify -> panel                                                                                                                                                                                                                               | link lands on `/tenders/detail?id=<id>`                                                                                                                                                        |
| Header CTA (no tender)                                                                                                                                                                                                                        | `/signup` or `/signin` plain; panel lands on `/tenders`                                                                                                                                        |
| Server-side `next` is the carrier (survives device switch); `localStorage` on the LP origin is not used, it is lost across origins. State B: `<id>` posted as a Netlify Forms hidden field `tender`; the access e-mail later links to step 6. |

## 6. Motion (marked for `ux`/`design`; purpose only, no spec)

| Where                                                                                                                                                                                   | Motion that helps comprehension                                                       | Comprehension job                                       |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| Hero field                                                                                                                                                                              | placeholder cycles through chips' examples                                            | shows what to type                                      |
| Search -> results                                                                                                                                                                       | skeletons -> cards fade/rise in with a short stagger; page scrolls the list into view | tells "it worked" and anchors the eye on the first card |
| Deadline chip                                                                                                                                                                           | amber pulse once when under 3 days                                                    | urgency without alarm                                   |
| Card -> preview                                                                                                                                                                         | shared-element expand of the card into the page                                       | keeps context of which tender                           |
| Gate                                                                                                                                                                                    | bottom sheet (mobile) / dialog rise; recap line lands first, fields second            | account reads as a step of the chosen tender            |
| Submit                                                                                                                                                                                  | button -> check state, sheet closes into toast                                        | confirms without a new screen                           |
| State B confirm                                                                                                                                                                         | tender card "pins" into a saved state                                                 | shows the tender is kept                                |
| All respect `prefers-reduced-motion` (replace with instant state change). No parallax or decorative loops: the current hero parallax/split-view animators are not part of this journey. |

## 7. The CNPJ radar

**Removed from the landing; its code and PNCP-by-CNPJ logic move to the panel (aptitude block, step 7).** One line: it demanded a document before value; search gives value with zero fields, and CNPJ matters only after a tender is chosen. Its e-mail gate is replaced by step 4. Also cut from home: `contact` section (now `/contato/`), `platform-tour` (cannot show a panel not live; returns in state A).

## 8. Decisions that most change the LP and panel

1. LP: 7 sections to 3 above the fold; persistent header with `Entrar` + `Criar conta`; every CTA enters the panel journey.
2. LP: contact form demoted to `/contato/`; qualification fields move into the panel profile.
3. LP: new `/?q=` and `/edital/?id=`; PNCP browser-side, SP fixed, no filters.
4. Panel: `next` survives signup -> verify -> login; tender detail is the first screen; wizard becomes an inline invitation with CNPJ the only required field.
5. API: sanitized `next` in the verification link.

## 9. First PR (minimum cut)

LP only: new header (state B `Receber acesso`), hero search + results + state B gate (Netlify Forms with hidden `tender`), remove CnpjRadar and Contact from `page.tsx`, add `/contato/`. No panel change. State A and `next` plumbing are PR 2.

## 10. Open questions for the owner

1. Is SP-only stated in the headline (`Editais abertos em SP`) acceptable, or hide the limit and add an "outras UFs: avise-me" capture?
2. State A gate: e-mail + password in the dialog, or e-mail only with magic link (fewer fields, needs API change)?
3. May anonymous visitors see tender results and preview without an account (assumed yes, PNCP data is public), gating only `Acompanhar`?
