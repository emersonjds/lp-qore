# Visual review: qore-245 preview (developer)

Scope: 13 blocks at 1440x900 and 375x812, plus hero above the fold. Benchmark: Linear, Stripe, Ramp, Vercel; virtia-lp footer (`virtia-lp/src/components/sections/footer.tsx`: big closing block, logo + nav row, mono copyright).
Note: element screenshots of tall sections miss reveal animations and the sticky header overlaps captures; those are capture artifacts and are NOT listed as bugs, except item 33.
Severity: P0 owner-visible/credibility, P1 polish that reads "template", P2 minor.

## A. Already decided (kept so nothing is lost)

1. Hero, P0: trial CTA = "Testar 7 dias grátis" + arrow icon, `bg-primary-tint text-primary border border-primary/20 hover:bg-primary-tint-strong` (hero.tsx:36). Check items beside it: "Sem cartão de crédito", "Acesso liberado pelo nosso time" (`home-content.ts` trialContent.terms; `text-label-md text-muted-foreground` with 16px `Check` icon `text-primary`).
2. Cobertura, P0: delete `marquee-toggle.tsx` and its mount in `coverage-marquee.tsx`; pause via `.marquee:hover, .marquee:focus-within { animation-play-state: paused }`; `@media (prefers-reduced-motion: reduce)` = static wrapped grid (already `.marquee-track` flex-wrap).
3. Funcionalidades/Como funciona, P0: ~225 px dead gap (both `bg-surface-low`, 96+96 padding). Strict alternation by RENDERED order, see item 4.
4. Global rhythm, P0: today bg = transparent, transparent, low, low, transparent x4, transparent, low, transparent. Set (page.tsx order): busca-editais bg, cobertura low, funcionalidades bg, como-funciona low, mercado bg, depoimentos low, planos bg, app low, quem-somos bg, faq low, licenca bg, footer dark. Implement `bg-surface-low` ONLY via an `alternate` prop on `SectionWrapper` computed from index, or hard-code per section. Padding `py-16 md:py-24 2xl:py-28` -> `py-14 md:py-20` (section-wrapper.tsx:6); hero keeps `pt-10 md:pt-16`.
5. Planos, P0: real prices with 20% launch discount: `<s class="text-body-md text-muted-foreground">R$ X</s>` + `<span class="text-headline-lg font-display">R$ Y</span><span class="text-muted-foreground">/mês</span>` + badge "-20% de lançamento" (`rounded-full bg-primary-tint px-2 py-0.5 text-caption text-primary`). Remove "R$ 000". Copy in `config/plans.ts`.
6. All sections, P0: remove every "Conteúdo de exemplo"/"Exemplo:" banner and label: plans.tsx:22 dashed note, testimonials badge "Exemplo: depoimento fictício", about.tsx team block (placeholder-frame/placeholder-bar + "Nome Exemplo N"), `.placeholder-frame` in globals.css:180. Simulated screens keep only "Dados fictícios" in the mock footer (CLAUDE.md rule) but NOT the orange pill "Exemplo ilustrativo" on hero/feature/app mocks (see 20).
7. FAQ, P0: center block (see item 30 for classes).
8. Footer, P0: redesign (section F below).

## B. Page grid and rhythm

9. All, 1440, P0: left edge is inconsistent. Header logo x=32, hero text x=152 (hero.tsx:18 `max-w-[1200px]`), every other section x=32 (Container 1440). Eyebrow/H2 jump 120 px between hero and cobertura. Fix: one container. Container = `max-w-[1280px] px-4 md:px-8` (container.tsx:5) for header, hero and all sections; delete `max-w-[1200px]` in hero. At 1440 the content then sits at x=80, consistent, and lines are shorter.
10. All, 1440, P0: every section header is left-aligned in a 1376 px container with `max-w-3xl` text, leaving the right 50% empty on cobertura, mercado, features, how-it-works, depoimentos, planos, faq. Decision: centered heading block for cobertura, como-funciona, mercado, depoimentos, planos, faq (`mx-auto max-w-2xl text-center` on the header div; eyebrow, H2, lead). Left-aligned only for split sections (hero, app, quem-somos, contato, funcionalidades). Add one `SectionHeader` component (`align: "center"|"start"`) in `components/layout/` to stop six copies.
11. All sections, P1: H2 is `headline-lg` 32/40 px; for a marketing page that is body-sized next to a 40 px H1. Marketing scale: H1 `text-5xl md:text-6xl lg:text-7xl tracking-[-0.04em] leading-[1.02]` (add tokens `--text-display` 4.5rem/1.02 and `--text-display-mobile` 2.5rem/1.05 in globals.css; hero only), H2 `text-headline-xl-mobile md:text-headline-xl` (2.5 rem). Eyebrow stays `text-label-sm`.
12. All sections, P1: eyebrow, H2 and lead are stacked with uneven gaps (eyebrow mt-2, lead mt-3, block mb-10/12/6/8 differs per section: features mb-10, plans mb-6, faq mb-12). Standardise in `SectionHeader`: `mt-3` H2, `mt-4` lead (`text-body-lg text-muted-foreground max-w-2xl`), block `mb-12 md:mb-14`.
13. All cards, P1: radii and shadows drift: `rounded-xl` (24 px) + `shadow-xs` for mercado, about, faq; `rounded-lg` (16) for municipality tiles and plan mock; dashed borders for placeholders; contact form `shadow-md`; plan cards `border` + `shadow-xs`. Rule: content cards `rounded-xl bg-card border border-border/60 shadow-sm`; featured card `border-primary shadow-lg`; tiles/inner rows `rounded-lg`. Replace all `shadow-xs` (Tailwind default, not a token) with `shadow-sm`.
14. All, P1: sections are flat. No depth, no accent. Add: a single soft radial in hero only (`bg-[radial-gradient(60%_50%_at_75%_0%,rgb(52_211_153/0.12),transparent)]` on the hero section) and `border-t border-border/60` between alternating bands. Do not add more gradients (B2B/government tone).

## C. Per section

### Header

15. Header, 1440/375, P0: only "Fale com nosso time" as outline button; no nav, no trial CTA, nothing says what to do. Add centered nav (md+): `Produto` `Planos` `Quem somos` `FAQ` as `text-label-md text-muted-foreground hover:text-foreground px-3 min-h-11`; right side: `Entrar` (ghost) + primary `Testar 7 dias grátis` (`Button` default, `h-10 px-4`); drop "Fale com nosso time" to the footer/plans. On 375: logo + primary CTA only; nav in `Sheet` (hamburger, 44 px). One primary CTA per viewport: hero primary is "Buscar editais"; header CTA then must be outline-tint (item 1 style) until the hero scrolls out, solid after. Simplest: header CTA always tint style.
16. Header, P2: `bg-background` + `border-b` opaque; use `bg-background/80 backdrop-blur-md` (sticky.site-header already) so content shows through on scroll.

### Hero (busca-editais)

17. Hero, 1440, P0: three CTA-like blocks compete: search field + "Buscar editais" (primary), 6 chips, "Fale com nosso time" outline + terms text. Hierarchy: search form dominant. After item 1 the secondary CTA is tint; keep one row: `[Buscar editais]` primary only inside the field; chips become `text-label-md` pills with a leading label "Experimente:" on the same row (wrap at 375), cut to 5 chips (drop "alimentação escolar", it wraps orphaned to line 2 at 1440).
18. Hero, 1440, P1: search input 48 px high, white on `#f8f9ff` with `border-input` is faint and the field is the hero. Make it `h-14 rounded-xl border-border shadow-md focus-within:shadow-lg`, button `h-14 rounded-xl px-6`, joined in one white pill container `rounded-2xl bg-card p-1.5 shadow-lg border border-border/60` (Linear/Vercel command bar look).
19. Hero, 1440, P1: legal microcopy "Dados do PNCP... Cobertura: só São Paulo..." is 12 px, line-length 640 px, 2 lines, sits between chips and CTA, reads as clutter. Move below the CTA row, `max-w-[52ch]`, `text-caption text-muted-foreground/90`; contrast 5.9:1 passes, keep.
20. Hero visual, 1440, P1: mock is grey-on-grey. Body text `text-muted-foreground` at 60% opacity (lines 4.1, 4.3, 4.4), small 12 px. Saturate: highlighted clause `bg-primary-tint-strong border-l-4 border-primary`, summary cards get coloured chips (`EXIGÊNCIA TÉCNICA` amber, `PRAZO` blue, `GARANTIA` primary), `shadow-lg` + 1 px `ring-1 ring-border`. Title "Pregão ..." truncated: drop the orange pill from the title bar (item 6) so the title has room: `truncate` max 24ch "Pregão 12/2026".
21. Hero visual, 1440, P1: mock is 838 px tall and runs below the 900 px fold, cropped at the bottom edge ("Resumo gerado por IA" cards cut). Limit to ~640 px: remove the 4.3/4.4 lines, or `max-h-[640px] overflow-hidden` with bottom fade `mask-image:linear-gradient(to bottom,#000 85%,transparent)`.
22. Hero, 375, P0: no trial CTA above the fold and no mock; first view is only form + chips + 2 lines microcopy. Add the item 1 CTA right under the search button, full width `w-full`, `mt-3`.

### Cobertura

23. Cobertura, 1440, P1: tiles are 12 visible of N, crest 48 px + 11 px label, last tile cut by edge with no fade. Add edge fade `[mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]` on `.marquee`; label `text-caption` 12 px (now ~11), tile `h-28 w-28`. Sources/credits block (2 lines + "Créditos dos brasões" disclosure) sits left, button right: with item 2 gone, put sources centered under the marquee in one `text-caption max-w-2xl mx-auto text-center`, credits disclosure inline after.
24. Cobertura, 375, P1: tile label "São Bernardo do Campo" clipped (3rd tile, text cut at tile height). Tile `h-24` -> `min-h-24 h-auto`, `text-[11px] leading-tight line-clamp-2`, or shorten display name key in `config/coverage.ts` ("São Bernardo").

### Funcionalidades

25. Funcionalidades, 1440, P1: tab list (left, 437 px) is plain white rows, active = full green; the progress bar sits as a stray 110 px line under the first tab. Make the active tab `bg-card border border-primary/30 shadow-md` with `text-primary` title and the progress bar INSIDE the tab bottom (`absolute inset-x-0 bottom-0 h-0.5 bg-primary origin-left animate-tab-progress`); inactive `bg-transparent hover:bg-card`. Green block + white contrast with the mock is too heavy.
26. Funcionalidades, 1440, P1: below the mock, a lead sentence + 3 bullets (18 px, left aligned at x=501) + disclaimer in 12 px sit loose, taking 170 px under the card and breaking the 2-col balance (left column ends at 590, right at 860). Move bullets into the mock column as a 3-col row of `rounded-lg bg-card p-4` mini cards, or into the left column under the tabs; the disclaimer becomes one `text-caption` line centered below.
27. Funcionalidades mock, 1440, P1: window title bar has 3 traffic-light dots + orange "Exemplo ilustrativo" pill + "Aderência" chips mint on mint. "Prefeitura Municipal Exemplo"/"Empresa Exemplo Ltda" read fake. Use realistic fictional names (e.g. "Prefeitura de Campinas", "Distribuidora Aurora Ltda") ONLY if licitacoes-expert approves; else keep. Rows `bg-surface-low` on white: raise to `bg-card border border-border shadow-sm` with a coloured left rail (`border-l-4 border-primary`) for aderência >= 85.
28. Funcionalidades, 375, P1: tabs row scrolls horizontally with "Checkli" cut and no affordance; mock title "Radar de edit..." truncated. Add right fade mask on the tab list, `snap-x`, and make tab labels shorter keys (`Radar`, `Resumo`, `Checklist`, `Prazos`, `Proposta`, `Equipe`) in `config/features.ts`; mock title just "Radar".

### Como funciona

29. Como funciona, 1440, P1: the 3 steps stretch 1376 px wide with 12 px node line; each step is centered text but section header is left aligned (mixed alignment); step 1 has an extra 12 px "Sem formulário longo" orphan line making column heights uneven; the CTA "Buscar editais agora" is a 2nd solid primary in the same viewport as nothing else (ok) but left-aligned and orphaned. Fix: centered header (item 10), `max-w-5xl mx-auto`, step number nodes `size-12 text-lg shadow-md ring-8 ring-primary-tint`, titles `text-title-md`, move orphan into step 1 body, CTA centered `mx-auto mt-12`.

### Mercado

30. Mercado, 1440, P1: 4 stat cards all identical weight; numbers 32 px green (#047857 on white 5.5:1, ok). Hierarchy: make the first stat dominant: `lg:col-span-2` with number `text-6xl font-display tracking-tight` and others `text-4xl`. Cards have `min-h` mismatch: the "R$ 272,0 bi" card is 3 lines, others 2, so sources sit at different heights: `flex flex-col` + `mt-auto` on source (already, verify). Sources are 12 px underlined, 4 identical lines of "Fonte: Ministério..." = noise: replace with one footnote under the grid (`text-caption text-center`) and per-card superscript `¹`.
31. Mercado, 375, P1: 4th stat card at opacity 0 in capture (reveal) – verify IO threshold; stack of 4 cards = 1040 px of scroll for numbers. Use `grid-cols-2` at 375 with `text-3xl` numbers and body `text-label-md`.
32. Mercado, 1440, P2: secondary button "Ver editais abertos em SP" is white outline floating left, after a left-aligned sentence: with centered header, center both.

### Depoimentos

33. Depoimentos, 1440, P0: section width 1436 (not 1440): a 4 px sliver, probable `scroll`/dashed orange 1 px line at the top and bottom edge (visible in capture at top: `border-t` orange); inspect `testimonials.tsx` for a `placeholder-frame` wrapper without padding. Remove with item 6.
34. Depoimentos, 1440, P1: 2 cards in a 1376 container, 674 px each, 18 px quote text, long lines (~70ch). Carousel with 2 items and prev/next arrows is overkill; render both static in `grid md:grid-cols-2 gap-6` (carousel only if >= 3). Card: big quote mark glyph `text-5xl text-primary/20 font-display` top-left, stars 16 px `text-warning`... no: keep primary green, 5 stars `size-4`, quote `text-title-md font-normal`, avatar `size-11 bg-primary text-primary-foreground` (solid, not tint). Delete "Cliente da Qore há 8 meses" if the product is not 8 months old (licitacoes-expert/brand to confirm: credibility risk, P0 copy).

### Planos

35. Planos, 1440, P1: three plan cards of unequal heights inside their grid (Profissional card is shifted 1 px down and content ends at different points; third card has empty space above button). Use `grid items-stretch` with `flex flex-col` and `mt-auto` on CTA; ALL buttons same height (`h-11`) and the featured card scaled via ring not offset: `lg:-my-2 shadow-lg ring-1 ring-primary` for featured.
36. Planos, 1440, P1: 3 identical "Fale com nosso time" buttons repeated (also in header and hero): replace with plan-specific CTAs "Testar o Essencial" etc. -> all open the trial dialog (`TrialButton source="plans-<id>"`); featured solid primary, others tint (item 1 style). Add a monthly/annual toggle ONLY if annual price exists; otherwise skip.
37. Planos, 375, P1: capture shows the third plan missing and 400 px of blank (reveal not fired) – verify `reveal-observer.tsx`: observe with `rootMargin: "0px 0px -10% 0px"` and `threshold: 0`, and add `@media (prefers-reduced-motion)` + `no-js` fallback, otherwise users who scroll fast see blanks. Also the footnote "A licença de teste... liberada pelo nosso time" 12 px orphan: fold into item 1 check item.

### App

38. App, 1440, P1: the phone mock (256 px wide, `border-8 border-foreground`) floats at x=950-1200 centered in its half with 240 px unused on the right; text left column 420 px. Align grid `lg:grid-cols-2 gap-16`, phone `w-72` right column `justify-self-center`, add a second offset phone behind (`rotate-6 opacity-60 scale-90`) or a soft `bg-primary-tint rounded-3xl` backdrop panel so it is anchored. Remove "Exemplo ilustrativo" pill inside the phone (item 6).
39. App, 1440/375, P1: badges "Em breve na App Store" and "Em breve no Google Play" are dashed, grey, look broken/disabled. Use solid black badge style: `inline-flex h-12 items-center gap-3 rounded-lg bg-foreground px-4 text-white` with Apple/Play icons (lucide `Apple`, `Play`) + two-line label (`text-[10px] uppercase` "Em breve" / `text-sm font-semibold` "App Store"); `opacity-90 cursor-default`, `aria-disabled`. Same component reused in the footer.
40. App, 375, P2: badges stack full-width one per row with 12 px gap and left align; make them a `flex-wrap gap-3` row of two (375 fits at `px-3`).

### Quem somos

41. Quem somos, 1440, P0: the team block (4 identical "Nome Exemplo N / Cargo de exemplo" cards under an orange dashed frame) is the worst look on the page and fails item 6. Remove entirely until real people exist (no team = no block). Replace with a 3-stat strip or leave the 3 value cards. `about.tsx:35` + `config/about.ts` team key.
42. Quem somos, 1440, P1: right column 3 white cards (title 16 + body 16) OK but unequal vertical position vs left text (starts above eyebrow, y=97 vs 104) and left column ends at 330 while right ends at 410. `items-center` or `items-start` with identical `pt-0`; give each card a 20 px `size-10 rounded-lg bg-primary-tint text-primary` icon (lucide `Eye`, `FileCheck`, `Scale`) to carry weight.
43. Quem somos, 375, P2: with the team block gone, the section drops from 1824 to ~1000 px.

### FAQ

44. FAQ, 1440, P0: header and accordion left aligned (x=32) with `max-w-3xl` (768) inside 1376 container; right 560 px empty. Fix `faq.tsx:8,14`: header `mx-auto mb-12 max-w-2xl text-center`; list `mx-auto max-w-3xl`; closing line `mx-auto max-w-3xl text-center`. Items: `rounded-xl bg-card border border-border/60 shadow-sm open:shadow-md`; question `text-title-md`; icon `size-5 text-primary`.
45. FAQ, 1440, P1: 10 questions all collapsed = 780 px column of identical bars. First item `open` by default, group in two columns? No: keep one column, reduce `gap-4` to `gap-3`, `min-h-14` stays. Add `[&_p]:max-w-[65ch]` for answers.
46. FAQ, 375, P2: ok; ensure summary tap target 56 px (kept).

### Contato (licenca-de-teste)

47. Licença de teste, 1440, P1: left column (H2 + lead + 3 checks + "Prefere buscar primeiro? [Buscar editais]") is top aligned and ends at 450 while the form runs to 825: 375 px dead space bottom-left. `lg:sticky lg:top-24 self-start` on the left column, and replace "Prefere buscar primeiro?" row (a competing button) with a text link `underline text-primary`. Add a trust line under the checks: shield icon + "Seus dados são usados só para liberar a licença" linking to privacy.
48. Licença de teste, 1440, P1: no eyebrow (every other section has one) – add `Licença de teste`; H2 38 px is bigger than other H2? (same token, but sits lower due to `pt` mismatch). Same `SectionHeader`.
49. Licença de teste form, 1440, P1: 7 fields + checkbox in one tall card; every field has a 12 px helper text → 14 helper lines of grey noise. Keep helper only for telefone and empresa/CNPJ; others use placeholder (`Seu nome`, `voce@empresa.com.br`, `Razão social ou CNPJ`) — currently empty inputs look unfinished (screenshot: Nome, E-mail, Empresa have no placeholder). Selects are native with default browser chevron, different height from inputs (44 vs 44 ok) but different font: style with `appearance-none` + `ChevronDown` icon to match `input.tsx`.
50. Licença de teste, 375, P1: the checkbox text and "Pedir licença de teste" fine; but section order places lead + checks + "Buscar editais" button above the form = 480 px before the first field. Hide the "Prefere buscar primeiro?" row on mobile (`hidden md:flex`).
51. Licença de teste, 1440, P1: no closing "final CTA" band: the page ends in a form then footer. Fine for a form-based close; but the card needs `shadow-lg border border-border/60` and the section `bg-background` + `bg-[radial-gradient(...)]` accent (item 14) so it reads as the climax.

## D. Cross-cutting

52. Contrast/size, P1: 12 px `text-caption` is used for legal lines, sources, helper text, badges (~60 instances). Contrast passes (muted-foreground #475569 on #f8f9ff = 7.2:1), but size is the problem: set minimum visible body `text-label-md` (14 px) everywhere except footer legal and chart sources.
53. Motion, P2: `reveal` is translateY 16 px 500 ms, same everywhere; add `transition-delay` stagger (`style={{transitionDelay: i*60ms}}`) on card grids (mercado, planos, about, depoimentos).
54. Focus, P2: `:focus-visible` double ring is good; keep.
55. Language, P2: three different labels for contact: "Fale com nosso time", "Falar com a gente" (footer navigation.ts), "Pedir licença de teste". After items 1/15: "Testar 7 dias grátis" (trial), "Fale com nosso time" (contact only in footer/plans link), remove "Falar com a gente".

## F. Footer (replaces `src/components/sections/footer.tsx` markup; keep `DetectionForm`s)

Decision: dark navy anchor (`bg-foreground`, #0b1c30), Stripe/Linear style; light page above, dark base grounds the page and fixes the "poor" look. Contrast: `text-white/70` on #0b1c30 = 9.6:1; `text-white/60` = 7.4:1; link hover `text-primary-light` (#34d399) = 9.8:1.

Copy keys to add to `config/home-content.ts` `footerContent`:

- `pitch`: "Editais abertos de SP que combinam com a sua empresa, em um só lugar."
- `coverage`: "Cobertura: estado de São Paulo" (exists)
- `disclaimer`: "A Qore informa riscos e prazos. A decisão de habilitação é da comissão de contratação." (exists)
- columns in `config/navigation.ts`:
  - Produto: Buscar editais `/#busca-editais`, Funcionalidades `/#funcionalidades`, Como funciona `/#como-funciona`, Planos `/#planos`, Perguntas frequentes `/#faq`
  - Empresa: Quem somos `/#quem-somos`, Fale com nosso time `CONTACT_HREF`, Política de Privacidade `PRIVACY_HREF`
  - Contato: `siteConfig.contact.email` (mailto), "São Paulo, SP", "Seg a sex, 9h às 18h" only if true (ask brand-strategist) else omit.

Markup:

```tsx
<footer className="bg-foreground text-white/70">
  <DetectionForm .../> <DetectionForm .../>
  <Container className="grid gap-12 py-16 md:py-20 lg:grid-cols-12">
    <div className="flex flex-col gap-5 lg:col-span-5">
      <Logo variant="inverse" />                      {/* white wordmark; add prop */}
      <p className="max-w-sm text-body-lg text-white">{footerContent.pitch}</p>
      <p className="inline-flex items-center gap-2 text-label-md">
        <MapPin aria-hidden className="size-4 text-primary-light" />{footerContent.coverage}
      </p>
      <div className="mt-2 flex flex-wrap gap-3">      {/* AppBadge x2, bg-white/10 variant */}
        <AppBadge store="apple" tone="inverse" /> <AppBadge store="play" tone="inverse" />
      </div>
    </div>
    <nav aria-label={accessibleLabels.footerNavigation}
         className="grid grid-cols-2 gap-10 sm:grid-cols-3 lg:col-span-7 lg:pl-10">
      {columns.map((column) => (
        <div key={column.title}>
          <h2 className="font-sans text-label-sm tracking-wider text-white uppercase">{column.title}</h2>
          <ul className="mt-4 flex flex-col">
            {column.links.map((link) => (
              <li key={link.href}>
                <a href={link.href}
                   className="inline-flex min-h-11 items-center text-label-md text-white/70 transition-colors hover:text-primary-light">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  </Container>
  <div className="border-t border-white/10">
    <Container className="flex flex-col gap-3 py-6 text-caption text-white/60 md:flex-row md:items-center md:justify-between">
      <p>© {year} {siteConfig.name}. Todos os direitos reservados.</p>
      <p className="max-w-xl md:text-right">{footerContent.disclaimer}</p>
    </Container>
  </div>
</footer>
```

Contato column is the third in the grid (`sm:grid-cols-3`); at 375 it wraps to 2 + 1 (Contato spans `col-span-2 sm:col-span-1`). `hasFooterLegalLine(legal)` line goes in the bottom bar as a third `<p>` (CNPJ line) when present. `AppBadge` = the shared component from item 39 with `tone` prop (`inverse`: `bg-white/10 text-white border border-white/15`). Headings use `h2` with `font-sans` to avoid the global `h2 { font-family: display }` rule. Footer must not show on top of `bg-surface-low`: the preceding section is `licenca-de-teste` with `bg-background`, so the dark band reads as a clean closing.
