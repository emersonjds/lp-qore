# QORE-242 CNPJ preview: IA, UX, copy, tests

Status: proposal. Extends `ia.md`, `ux.md`, `copy.md` (QORE-235, not reopened). Taken decisions (Emerson, 2026-12-10) are inputs, not options: CNPJ on the home search; browser calls BrasilAPI; CNAE descriptions become PNCP `/api/search` terms (SP, `recebendo_proposta`); company card + 4 to 5 tenders; the rest as a count behind the same gate carrying the CNPJ; no API of our own. UI strings pt-BR quoted exactly; spec in English. Never interpolate server text (BrasilAPI or PNCP) in the UI.

Verified against the live API (`/api/cnpj/v1/00000000000191`, 2026-12-10): `situacao_cadastral` is a **number** (2 = ATIVA), `descricao_situacao_cadastral` is the string; `porte` is `"DEMAIS"` for non-micro/small; `municipio` is UPPERCASE; `cnaes_secundarios[]` is `{codigo:number, descricao}`; the payload carries `qsa`, address, phones, e-mail, capital. The parser **whitelists** fields (below); everything else is dropped at parse time, never stored or cached.

## 1. IA

### 1.1 Entry: same field, auto-detect (no tab, no toggle)

Rejected: tab/toggle `Buscar por CNPJ`. It doubles the hero controls, adds a mode the visitor has to understand and loses on 375 px. One field, one submit, the system reads the input.

Classification on submit (`classifyQuery(raw)`), in order:

1. `compact = raw.trim().toUpperCase()` with `. / - ` and whitespace removed.
2. `compact` matches `^[0-9A-Z]{12}[0-9]{2}$` -> **cnpj** (alphanumeric format, July 2026: 12 alphanumeric root+order chars, 2 numeric check digits). The numeric check-digit tail is what separates a CNPJ from a 14-letter word. Original input must only contain `[0-9A-Za-z./\- ]`.
3. `compact` is only digits and 8 to 18 long (not 14) -> **cnpj-malformed** (error, no request). Length 11 is reported as a probable CPF (do not process personal data).
4. Else -> **keyword** (existing flow, min 3 chars).

Mask: none while typing (a mask breaks paste, alphanumerics and mobile keyboards). On a valid submit the field is rewritten to `00.000.000/0000-00` (display only). Paste of any punctuation form works. `inputMode` stays text (alphanumeric); keyboard stays full.

### 1.2 URL state

- `/?cnpj=<14 chars normalized, uppercase, no punctuation>`. Mutually exclusive with `?q=`; if both present, `cnpj` wins.
- Submit: `history.pushState` once per search (same rule as `q`). Retry and gate do not push.
- Load with valid `?cnpj=` (passes check digits): fills the field with the masked value and runs. Invalid `?cnpj=`: hero, no error (same rule as short `?q=`). `popstate` re-runs from URL.
- Keyword submit or chip click after a CNPJ search: `pushState('/?q=...')` drops `cnpj`. `Limpar busca`: `pushState('/')`.
- sessionStorage cache keyed `cnpj:<normalized>`, TTL 10 min, same mechanism as `q`, storing only the whitelisted company fields and the tender list (shown + count). Back from `/edital/?id=` restores instantly. Nothing goes to localStorage.

### 1.3 Result block, DOM order = reading order (no CSS `order`)

```
<section aria-live=polite aria-busy>             (results region, same as keyword)
  h2 (tabIndex -1)  "Empresa encontrada: {name}. 5 editais abertos em SP."   <- announced once, visible as count line
  company card      name, CNPJ formatted, CNAE principal, porte . municipio/UF, status chip
  note (p)          "Fonte: Receita Federal, via BrasilAPI. Dado público; não guardamos o seu CNPJ nesta página."
  disclaimer (p)    "Prévia por CNAE: ..."
  <ol> 4 to 5 tender cards                        (same card as keyword results)
  locked block      count text + 2 aria-hidden placeholder rows + primary CTA
  chips / Limpar busca
```

Order rationale: who we looked up first (confirms the right company before showing anything), the honest label before the list (it frames what the list is), then the value, then the gate. The gate comes last, after the visitor saw proof.

Company card content (whitelist, nothing else): display name, CNPJ (formatted), `cnae_fiscal_descricao`, porte (only micro/small; `DEMAIS` omitted), `municipio` (title-cased) + `uf`, situação chip. Never render or keep `qsa`, address, phone, e-mail, capital, `natureza_juridica`.

MEI privacy: MEI `razao_social` is `NOME 12345678901` (owner name + CPF digits). Display name = `nome_fantasia` if non-empty else `razao_social`, always with `\s\d{11}$` stripped. Test with a recorded MEI payload.

Tender cards: identical component to keyword results (one link, `<h3>` object, `<time>`). No new card.

Locked block: the visible count is **real text**. The two placeholder rows are generic grey bars (`aria-hidden`, CSS blur is decoration only). Do not render real tender data under a CSS blur (inspectable in DOM and read by assistive tech). Count rule is in 2.5.

Gate: same `AccessGate`, new optional prop `cnpj: {value, name} | null` replacing the `tender` recap. Recap line `Empresa: {name}`. Carry:

- State A: `navigate(buildSignupUrl(...))` fragment becomes `#email=<enc>&cnpj=<enc>`. No `next` (panel opens its own onboarding; the panel reads `#cnpj`, prefills the company, clears the hash). Panel change is a follow-up card for `front`.
- State B: Netlify form `acesso` gets `<input type="hidden" name="cnpj">`; the **static** form definition in the build HTML must declare the field or Netlify drops it. Existing `tender` hidden stays, empty in this mode.
- E-mail still the only visible field.

### 1.4 Coexistence with keyword search

Same results region, one active result at a time (cnpj or keyword), latest submit wins, previous request aborted. Company card has no "edit"; the field above is the edit. `Refinar busca` focuses and selects the field text (same as keyword). No keyword + CNPJ combined query (cut: two filters, double the states, unproven).

## 2. UX

### 2.1 Flow

```
type -> [classify]
  keyword          -> existing flow (ux.md section 1)
  cnpj-malformed   -> inline error, no call, focus stays
  cnpj, bad digits -> inline error, no call, focus stays
  cnpj valid       -> stage 1: BrasilAPI (8 s)
       ok, ATIVA   -> stage 2: PNCP terms (sequential)
            >=1 tender        -> success
            0 tenders         -> empty-company
            all terms failed  -> PNCP error (company card kept)
            no usable terms   -> no-terms
       ok, not ATIVA          -> inactive (no PNCP call)
       400/404                -> not found
       429/5xx/timeout/net    -> BrasilAPI down
       offline                -> offline
  success: Ver edital -> /edital/?id= (cache restores on back) | CTA -> gate -> A: panel signup | B: success
```

Cancel: a new submit aborts both stages (`AbortController`); only the latest renders. `Esc` in the field clears it if non-empty (existing).

### 2.2 States

| State           | Behavior and copy (strings in section 3)                                                                                                                                                                                                                                                                                                 |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Typing          | No validation while typing. Validate on blur only if non-empty and classified cnpj/cnpj-malformed.                                                                                                                                                                                                                                       |
| Malformed       | `errorCnpjLength` (or `errorCpf` for 11 digits). `aria-invalid`, `aria-describedby`, focus stays. No request.                                                                                                                                                                                                                            |
| Bad check digit | `errorCnpjInvalid`, before any call. Identical digits (`00000000000000`) invalid.                                                                                                                                                                                                                                                        |
| Loading 1       | Region `aria-busy=true`, company-card skeleton + 3 tender skeletons. Live text `Consultando o CNPJ…`. Submit shows `Buscando…`, `aria-disabled`, field enabled.                                                                                                                                                                          |
| Loading 2       | Company card already rendered (real data, not skeleton again); tenders skeleton. Live text `Buscando editais…`.                                                                                                                                                                                                                          |
| Slow            | At 1.5 s of the current stage: `A consulta está demorando. Continuamos tentando.` (polite). BrasilAPI timeout 8 s then abort -> BrasilAPI down. PNCP: reuse existing per-request 8 s + retry rules. PNCP phase budget 20 s; no new term starts after 12 s elapsed (render what exists).                                                  |
| Success         | h2 + card + list + locked block. Focus does not move (same rule as keyword); Tab from field goes to `Buscar editais`, chips, `Refinar busca`, company card (not interactive), tender links, gate CTA. Live: one announcement after both stages (`resultCount`), `aria-busy=false`. Stage 1 alone is not announced (avoids two messages). |
| Empty-company   | Company card + `emptyTitle` + `emptyHint`; CTA `Receber aviso de novos editais` opens the gate (same carry). Live region announces the title. Not an error.                                                                                                                                                                              |
| No-terms        | Company card + `noTermsTitle` + `noTermsHint`; focus stays; field refocused on the `Buscar pelo que a empresa vende` button.                                                                                                                                                                                                             |
| Inactive        | Company card with status chip `Situação cadastral: {label}` (label map below), **no PNCP call**, `inactiveTitle` + `inactiveHint`. Not worded as habilitação.                                                                                                                                                                            |
| Not found       | `role="alert"`, `notFoundTitle` + `notFoundHint`, chips visible. No card.                                                                                                                                                                                                                                                                |
| BrasilAPI down  | `role="alert"`, `downTitle`, `Tentar de novo` (re-runs stage 1), secondary `Buscar pelo que a empresa vende` (focus field, clears nothing). No status code, no body.                                                                                                                                                                     |
| PNCP error      | Company card stays. Under it `role="alert"` `pncpErrorTitle` + `Tentar de novo` (re-runs **only stage 2**, company not refetched) + `Ver no portal do PNCP`.                                                                                                                                                                             |
| Partial         | Some terms failed, >=1 returned tenders: show them, no error (silent). All failed + no tenders: PNCP error. Count line then says `Pelo menos` (it is already a lower bound).                                                                                                                                                             |
| Offline         | `offline` string (existing), `Tentar de novo`, one auto-retry on `online`.                                                                                                                                                                                                                                                               |
| Disabled        | Submit never `disabled`; `aria-disabled` while loading.                                                                                                                                                                                                                                                                                  |
| No permission   | N/A (anonymous).                                                                                                                                                                                                                                                                                                                         |

Inactive label map (`descricao_situacao_cadastral`): `SUSPENSA` -> `Suspensa`, `INAPTA` -> `Inapta`, `BAIXADA` -> `Baixada`, `NULA` -> `Nula`, other -> `Não ativa`. Active test: `descricao_situacao_cadastral === "ATIVA"` (the numeric `situacao_cadastral === 2` is the same fact; read the string, fall back to the code if the string is missing).

### 2.3 Alphanumeric CNPJ (July 2026)

Validate locally with the module-11 algorithm on `charCode - 48` values: weights `[5,4,3,2,9,8,7,6,5,4,3,2]` and `[6,5,4,3,2,9,8,7,6,5,4,3,2]`; `rest < 2 ? 0 : 11 - rest`. Digits-only CNPJs give the same result as the old validator (the old rule is the subset). Reject all-equal characters. Local validation is authoritative for the "check digit" error. Whether BrasilAPI already serves alphanumeric CNPJs is unverified: if it answers 400/404 for a locally valid alphanumeric CNPJ the visitor gets `notFoundTitle`, which is truthful enough. No special copy. Recorded fixtures cover one numeric and one alphanumeric (locally valid, BrasilAPI 404).

Reference logic from the deleted `src/lib/cnpj.ts` could not be diffed from here (no shell in this run); the implementer takes it from `git show $(git log --diff-filter=D --format=%H -1 -- src/lib/cnpj.ts)^:src/lib/cnpj.ts` and extends it with the alphanumeric weights above.

### 2.4 Search terms (rule)

Input: `cnae_fiscal_descricao` first, then `cnaes_secundarios[].descricao` in API order.

Per description: lowercase, strip punctuation, split words, drop words in `GENERIC_WORDS`, keep the first 3 remaining words, join with space. Description with 0 words left is skipped. Keep accents (PNCP handles them).

`GENERIC_WORDS` (config, tested): `de da do das dos e em às ao aos para com a o as os no na por ou outros outras outro outra demais não nao especificado especificada especificados especificadas anteriormente exceto inclusive principalmente comércio comercio varejista atacadista serviços servicos serviço atividades atividade prestados empresas similares relacionados artigos produtos`.

Why 3 words: PNCP `q` behaves as AND over words; a 9-word CNAE returns almost nothing. Why drop commerce words: `Comércio varejista de` is the CNAE's business model, not the object of the edital.

Example: `Comércio varejista de artigos do vestuário e acessórios` -> `vestuário acessórios`. `Outras atividades de serviços prestados principalmente às empresas não especificadas anteriormente` -> 0 words -> skipped (`às`, `ao`, `aos` are in `GENERIC_WORDS`).

Dedupe terms: skip a term that equals, or whose word set is a subset of, a term already queued. Max **3 terms** (primary + 2 secondaries), taken in order.

### 2.5 Calls, dedupe, order, count

**Sequential, stop early, 1 s spacing.** Decision and why:

- Call 1 = primary term, page 1, `tam_pagina=10` (existing `buildSearchUrl`).
- If unique tenders >= 5 after call 1: stop. Most CNPJs with a clear primary CNAE cost **one** PNCP call.
- Else call the next term after 1 s, repeat up to 3 calls. Worst case adds 2 s of spacing. Parallel is rejected (PNCP rate limit is undocumented and the browser IP is the visitor's; a burst of 3 is the likeliest way to get 429 on a free public API). 2 s spacing rejected: the worst case becomes 4 s of dead time on a visitor already waiting; 1 s is enough to not burst, and a 429 gets one retry after 2 s through the existing retry.
- Dedupe by `numero_controle_pncp` (`Tender.id`), first occurrence wins.
- Order: primary-term results first (PNCP `-data`, newest first), then secondary terms in order. The CNAE principal is the strongest signal, so it fills the visible slots. No client re-sorting by deadline (keeps the list explainable: "same as keyword search").
- **Shown: 5** (`PREVIEW_SIZE = 5`). If fewer than 5 unique exist, show all of them. 4 only happens when only 4 exist.
- **Count (locked block)** = `max(uniqueFetched, largest term total) - shown`, a **lower bound**, never a sum (terms overlap). Copy uses `Pelo menos N outros editais`. `N = 0` -> no locked block, only the quiet CTA line `resultsFooter`.
- Does not apply `MAX_RESULTS`/load-more: the preview has no `Ver mais`; more is the panel.

### 2.6 Keyboard, focus, announcements

- Tab order: field -> `Buscar editais` -> chips -> `Refinar busca` -> tender links -> gate CTA -> FAQ. The company card is not a tab stop (no link); the `Ver no portal do PNCP` link only appears in the error state.
- Gate dialog: focus enters the e-mail field, returns to the CTA on close (existing `AccessGate` behavior, Radix). Do not change.
- Live region: one `aria-live="polite"` region, set once per outcome. Errors use `role="alert"` and are not duplicated in the live region.
- Company card is a `<section aria-label>` from `accessible-labels.ts` (`Empresa consultada`); the status chip text is real text, not color. Placeholder rows `aria-hidden`.
- Focus-visible and 44 px targets via existing primitives.

### 2.7 Mobile 375 px

```
[ field                      ]   16 px font, 48 h
[ Buscar editais             ]
 helper
--------------------------------
 Empresa encontrada: ACME LTDA. 5 editais abertos em SP.
+------------------------------+
| ACME LTDA                    |
| 00.000.000/0001-91           |
| Comércio varejista de ...    |   CNAE clamped to 2 lines
| Pequena empresa . Campinas/SP|
| [Situação: Ativa]            |
+------------------------------+
 Fonte ... / Prévia por CNAE ...
 [tender card] x5   (single column)
+------------------------------+
| Pelo menos 32 outros editais |
| [bar][bar]  (aria-hidden)    |
| [Criar conta e ver a lista ] |   full width, 44+ px
+------------------------------+
```

Desktop 1280: same single column, max 720 centered (reading width, same as keyword results). No horizontal scroll: CNPJ and names `break-words`; long CNAE clamps. Footer-fixed CTA is not used (no sticky bar; it would cover the last tender on 375).

## 3. Copy pt-BR (goes to `src/config/tender-search.ts`)

```ts
export const cnpjCopy = {
  placeholder: "O que vende? Ou o CNPJ da empresa",
  helper:
    "Dados do PNCP, o portal oficial de contratações públicas. Cobertura: só São Paulo. Digite o CNPJ para ver editais que combinam com a atividade da empresa.",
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
```

State B stores the CNPJ in Netlify Forms (that is "keeping it", after an explicit submit). `source` says "nesta página" (nothing persists before submit); `cnpjNote` in the gate discloses that submitting carries it. Legal (Termos/Política) lines stay the existing `PolicyLine`; check with `siteConfig.legal` owner that Política de Privacidade names CNPJ in the form data (privacy.ts).

Accessible labels to add in `accessible-labels.ts`: `companyLabel` = `Empresa consultada`; locked rows `aria-hidden`, no label. Field `label` stays `Buscar editais` (existing); optionally extend to `Buscar editais ou CNPJ` (accessible name should say the field accepts a CNPJ; recommended).

Tone checks: no "habilitada/inabilitada", no "chance de vitória", present tense, no `assine*`. `aderência` is the product's relevance score, not a win probability. The preview is rule-based on CNAE, not AI; no AI label needed (if the panel's list is AI-ranked it carries its own label there).

## 4. Tests (implementer)

TDD, red then green per slice. Coverage stays >= 91%. Add `tests/forbidden-terms.ts` pass over `cnpjCopy` and `cnpjGateCopy`.

Unit (`src/lib/__tests__/cnpj.test.ts`, `cnpj-preview.test.ts`):

- `classifyQuery`: `11.222.333/0001-81` -> cnpj; `11222333000181`; lowercase alphanumeric `12abc34501de35` (valid fixture) -> cnpj; 14-letter word -> keyword; 11 digits -> cpf; 13 digits -> malformed; `uniforme escolar` -> keyword; `2024` -> keyword (then min 3 letters rule).
- `isValidCnpj`: valid numeric; valid alphanumeric; wrong digit; all-equal; length 13/15; mixed punctuation.
- `formatCnpj` for numeric and alphanumeric.
- `parseCompany`: whitelist (output has no `qsa`, `logradouro`, `cep`, phones, e-mail, `capital_social`); MEI name strips trailing 11 digits; `nome_fantasia` empty falls back; `DEMAIS` porte omitted; `municipio` title-cased; non-ATIVA map; missing optional fields do not throw; non-object payload -> parse failure.
- `buildTerms`: example outputs from 2.4; generic-only description skipped; subset dedupe; cap 3; accents preserved; empty `cnaes_secundarios`.
- `mergeTenders`: dedupe by id, primary-first order, `shown <= 5`, count lower bound = `max(unique, largest total) - shown`, never negative.
- `fetchCompany` (injected fetcher): 200 -> found; 400 and 404 -> not-found; 429, 500, network TypeError, abort timeout at 8 s (fake timers) -> unavailable; offline -> offline; response body never reaches the result.
- `searchByCnpjTerms`: stops after call 1 when >=5; goes to call 2/3 with 1 s spacing (fake timers) otherwise; all failed -> error; one failed + others ok -> success; aborted signal stops further calls.

Component (`tender-search.test.tsx`, recorded fixtures under `src/components/sections/__tests__/fixtures/`: `brasilapi-active.json`, `brasilapi-mei.json`, `brasilapi-inactive.json`, `pncp-primary.json`, `pncp-empty.json`):

- Invalid check digit: no fetch called, `aria-invalid`, error linked by `aria-describedby`, focus stays in the field.
- Success: company card, 5 tender cards, locked block with count, live region text once, `aria-busy` true then false, DOM order equals section 1.3, no `order-` classes.
- Locked block contains no tender titles in the DOM.
- Not found, BrasilAPI down, PNCP error (company card kept, retry reruns only PNCP: BrasilAPI mock called once), offline, empty-company, no-terms, inactive (no PNCP request), partial.
- Error texts never include the mocked server message.
- URL: submit pushes `?cnpj=`, load with valid `?cnpj=` runs, invalid `?cnpj=` shows hero, `cnpj` wins over `q`, keyword after CNPJ drops `cnpj`, popstate, back from preview restores from cache without fetch.
- Race: second submit aborts the first, only the second renders.
- Gate: CTA opens `AccessGate` with recap `Empresa: ...`; state A navigates with `#email=...&cnpj=...` and no `next`; state B form posts `cnpj` (check the static `acesso` form in the build HTML declares `name="cnpj"`: add to `test:export`).
- `cnpj` never appears in `localStorage`; cache only in `sessionStorage`; `qsa` never in either.

E2E (Playwright, route-mocked BrasilAPI and PNCP, 375 and 1280):

- Happy path numeric CNPJ -> card -> 5 tenders -> gate A navigation URL asserted.
- Same with state B and Netlify POST payload containing `cnpj`.
- `expectNoClipped` on the result block at 375, 1024, 1280, 1440; CTA and chips >= 44 px; field font 16 px; no horizontal scroll with a 60-char razão social and a long CNAE.
- Keyboard-only run: type, Enter, Tab to first tender, Enter opens the preview, back restores the list.
- Slow BrasilAPI (mock delay 9 s) -> down state with retry; slow PNCP shows the `slow` line at 1.5 s.

## 5. Merge-blocking checklist

- [ ] No BrasilAPI/PNCP text in any UI string (grep + test).
- [ ] `qsa` and address fields absent from parser output, cache and DOM.
- [ ] MEI CPF digits stripped from display.
- [ ] Check digits validated before any request; CPF never sent anywhere.
- [ ] Locked rows are placeholders, no real tender data under blur.
- [ ] Count is a lower bound, copy says `Pelo menos`.
- [ ] One live announcement per outcome; errors `role="alert"`.
- [ ] Netlify `acesso` static form declares `cnpj`; state A fragment carries `cnpj`.
- [ ] 375 px: no horizontal scroll, targets >= 44 px, field 16 px.
- [ ] No forbidden term, no "habilitada/inabilitada", no win-probability wording.

## 6. Found in passing (not requested)

- `src/config/tender-search.ts:8` placeholder (47 chars) likely clips on 375 px at 16 px (~37 chars fit in a 300 px field). Not measured here; confirm in the e2e. The new placeholder (33 chars) fits.
- `copy.md` and `CLAUDE.md` (line 7) describe the journey without the CNPJ mode; update both when this ships.
- Panel (`qore-web`) needs a follow-up to read `#cnpj` next to `#email` in signup; no card exists yet for it.
