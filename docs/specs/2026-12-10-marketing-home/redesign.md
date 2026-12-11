# QORE-254: Marketing home redesign (UI, IA, UX)

Status: approved direction, ready for implementation · Owner: design director · Supersedes: `spec.md` sections 0.5-0.6, 1, 2, 3, 4, 14, 15 and every item of `visual-review.md` (appendix A). Sections of `spec.md` not named here (search journey, trial form fields/validation, CNPJ lookup, JSON-LD, placeholder guard mechanics) stay valid.

Owner feedback this answers: "apagada, sem cores vivas, sem vontade de rolar". Goal: a page that converts and scores >= 8 on Awwwards (design, usability, creativity, content) without losing Lighthouse mobile performance >= 0.9 and 1.0 on accessibility, best practices and SEO.

## 0. Decisions (no menu)

1. **Concept "SP acende"**: the state of São Paulo is a dark map of 645 municipalities; every one publishes editais; the Qore lights up the ones that are yours. One idea, carried by the hero scene, the colour system (dark ink + luminous emerald) and the scroll story.
2. **Dark/light rhythm**: the page opens dark, alternates, and closes dark (final CTA + footer as one block). Contrast between bands is what replaces the "flat and pale" look, not more gradients per section.
3. **Hero scene = raw WebGL points (no three.js)**: 645 points + additive glow is one shader; three.js would add ~150 KB gz for a scene graph we do not use.
4. **Search stays the hero's primary action**; trial CTA "Testar 7 dias grátis" is the secondary action, also the header CTA.
5. **Header is always dark glass** (one state, no JS): it reads over dark and light bands and removes the transparent/solid swap.
6. **Reveal is scroll-driven CSS** (Virtia `reveal.tsx`): no IntersectionObserver, so no blank sections on fast scroll; browsers without `animation-timeline` show content as is.
7. **Testimonials, plans and team ship to production** (owner decision): plans with real prices, testimonials disclosed by one muted line "Depoimentos ilustrativos", team real. `PlaceholderGate` no longer wraps them.
8. **No "Dados fictícios", "Exemplo ilustrativo" or "Exemplo:" anywhere** (owner decision). The project `.claude/CLAUDE.md` convention line about simulated screens must be updated in slice 2 (main session edits it; agents do not touch CLAUDE.md).
9. **Fictional mock data never names a real agency next to a fictional edital**: mocks show modalidade, objeto, aderência and prazo; agency field uses generic "Prefeitura Municipal" / "Secretaria de Educação" (licitacoes-expert rule: a real city + an invented pregão reads as a claim).

## 1. Concept and narrative (scroll story)

| Beat                  | Section                            | Band                | What the visitor feels/learns                                                           |
| --------------------- | ---------------------------------- | ------------------- | --------------------------------------------------------------------------------------- |
| 1. The noise          | Hero                               | dark                | "SP publishes a lot; this lights up mine." Map scene pulses; the search is right there. |
| 2. The proof of reach | Coverage band (inside hero bottom) | dark                | 15 brasões: "they read what these buyers publish".                                      |
| 3. The product        | Produto (sticky story)             | light               | 6 screens, one per stage: radar → resumo → checklist → prazos → proposta → equipe.      |
| 4. Simplicity         | Como funciona                      | light-2             | Three steps, a line that draws as you scroll.                                           |
| 5. Why now            | Mercado                            | dark                | Massive sourced numbers in luminous gradient.                                           |
| 6. Trust              | Depoimentos                        | light               | Six faces, five stars, real-sounding jobs.                                              |
| 7. Price              | Planos                             | light-2             | Struck list price, launch price, featured dark card glowing.                            |
| 8. Soon               | App                                | forest (deep green) | Phone mock, "Em breve" badges.                                                          |
| 9. Who                | Quem somos                         | light               | Mission + the four real people.                                                         |
| 10. Doubts            | FAQ                                | light-2             | Centered accordion.                                                                     |
| 11. Close             | Licença de teste + footer          | dark                | One big question, the form, the end.                                                    |

Scene-to-story link: as the hero scrolls out, the scene zooms in (uniform `uScroll`), non-matching points dim to 15% and 24 "match" points stay lit in luz/lime. That is the product promise shown, not told.

## 2. Tokens (replace the `@theme` block in `src/app/globals.css`)

Existing tokens stay (shadcn/ui primitives depend on them); the block below adds the vivid layer and the marketing type scale. All pairs used are listed in the contrast table; any pair not in it is not allowed.

```css
@theme {
  /* existing light tokens: keep as they are (background #f8f9ff, foreground #0b1c30, primary #047857, ...) */

  /* Dark layer */
  --color-ink-950: #04111f; /* dark band background */
  --color-ink-900: #0b1c30; /* card on dark, = foreground */
  --color-ink-800: #13294a; /* raised card on dark, input on dark */
  --color-ink-line: rgb(232 240 250 / 0.1);
  --color-forest: #022c22; /* app band, = qore-web brand-950 */
  --color-snow: #e8f0fa; /* text on dark */
  --color-snow-muted: #a3b3c7; /* secondary text on dark */

  /* Vivid layer (dark backgrounds only, or as fills behind ink text) */
  --color-luz: #34d399; /* primary CTA fill on dark, accents */
  --color-luz-soft: #6ee7b7; /* links/eyebrows on dark */
  --color-teal: #2dd4bf;
  --color-lime: #bef264;
  --color-sol: #fbbf24; /* warm accent: stars, launch badge, "novo" ping */
  --color-sol-text: #b45309; /* warm accent as text on light */
  --color-sol-tint: #fff7e6;

  /* Gradients */
  --gradient-luz: linear-gradient(100deg, #6ee7b7 0%, #2dd4bf 45%, #bef264 100%);
  --gradient-mesh-dark:
    radial-gradient(60% 55% at 78% 12%, rgb(16 185 129 / 0.34), transparent 70%),
    radial-gradient(45% 40% at 8% 88%, rgb(45 212 191 / 0.16), transparent 70%),
    radial-gradient(40% 35% at 60% 110%, rgb(190 242 100 / 0.1), transparent 70%), #04111f;
  --gradient-mesh-forest:
    radial-gradient(55% 60% at 85% 30%, rgb(52 211 153 / 0.28), transparent 70%), #022c22;
  --gradient-hairline: linear-gradient(
    90deg,
    transparent,
    rgb(52 211 153 / 0.6),
    rgb(190 242 100 / 0.5),
    transparent
  );

  /* Marketing type scale (Hanken Grotesk 600-800 for display, Inter 400-600 for text) */
  --text-display-1: clamp(
    2.75rem,
    1.75rem + 4.4vw,
    5.75rem
  ); /* 44 / 62 / 84 / 92 px at 375 / 768 / 1280 / 1440 */
  --text-display-1--line-height: 0.96;
  --text-display-1--letter-spacing: -0.04em;
  --text-display-1--font-weight: 800;
  --text-display-2: clamp(2.25rem, 1.6rem + 2.8vw, 4rem); /* 36 / 47 / 61 / 64 px */
  --text-display-2--line-height: 1.02;
  --text-display-2--letter-spacing: -0.035em;
  --text-display-2--font-weight: 700;
  --text-display-stat: clamp(
    3.5rem,
    2rem + 6vw,
    7.5rem
  ); /* 56 / 78 / 109 / 118 px, dominant number only */
  --text-display-stat--line-height: 0.9;
  --text-display-stat--letter-spacing: -0.045em;
  --text-display-stat--font-weight: 800;
  --text-body-xl: clamp(1.0625rem, 0.95rem + 0.5vw, 1.375rem); /* 17 / 19 / 21 / 22 px, leads */
  --text-body-xl--line-height: 1.55;
  --text-eyebrow: 0.75rem;
  --text-eyebrow--line-height: 1rem;
  --text-eyebrow--letter-spacing: 0.16em;
  --text-eyebrow--font-weight: 600;
  /* existing headline-*, title-md, body-*, label-*, caption stay */

  /* Radii: keep sm .25 / md .5 / lg 1 / xl 1.5rem; add */
  --radius-2xl: 2rem; /* dark feature panels, featured plan, final form card */

  /* Shadows and glows */
  --shadow-elevated:
    0 1px 0 0 rgb(255 255 255 / 0.06) inset, 0 24px 48px -12px rgb(4 17 31 / 0.35),
    0 8px 16px -8px rgb(4 17 31 / 0.2);
  --shadow-float: 0 32px 64px -16px rgb(15 23 42 / 0.18), 0 12px 24px -12px rgb(4 120 87 / 0.12);
  --shadow-glow: 0 0 0 1px rgb(52 211 153 / 0.35), 0 12px 40px -8px rgb(16 185 129 / 0.55);
  --shadow-glow-sol: 0 0 0 1px rgb(251 191 36 / 0.4), 0 8px 28px -8px rgb(251 191 36 / 0.45);

  /* Motion */
  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-in-out-quart: cubic-bezier(0.76, 0, 0.24, 1);
  --duration-fast: 150ms;
  --duration-base: 300ms;
  --duration-reveal: 700ms;
  --duration-lift: 900ms;
  --animate-lift: lift var(--duration-lift) var(--ease-out-expo) both;
  --animate-marquee: marquee 60s linear infinite;
  --animate-ping-soft: ping-soft 2.4s var(--ease-out-expo) infinite;
}
```

Utilities to add (`@utility`): `text-gradient-luz` (background `--gradient-luz`, `background-clip: text`, `color: transparent`, `-webkit-text-fill-color` + fallback `color: var(--color-luz-soft)` under `@supports not (background-clip: text)`), `bg-mesh-dark`, `bg-mesh-forest`, `bg-grain` (SVG `feTurbulence` data URI, `opacity: .05`, `mix-blend-mode: overlay`, `pointer-events: none`; CSP allows `img-src data:`), `gradient-border` (1px border via `background: linear-gradient(var(--color-ink-900),var(--color-ink-900)) padding-box, var(--gradient-luz) border-box; border: 1px solid transparent`), `hairline-luz` (1px top line with `--gradient-hairline`).

Fonts: regenerate the Hanken Grotesk subset with weight axis `600 800` (README command, `assets/fonts/`), `layout.tsx` `weight: "600 800"`. Budget +4 KB.

### Contrast table (WCAG 2.x, computed)

| Text                     | Background                                       | Ratio              | Use                                        |
| ------------------------ | ------------------------------------------------ | ------------------ | ------------------------------------------ |
| snow #e8f0fa             | ink-950 #04111f                                  | 16.54              | body/headings on dark                      |
| snow-muted #a3b3c7       | ink-950                                          | 8.89               | leads, captions on dark                    |
| snow-muted               | ink-900 #0b1c30                                  | 8.04               | card text on dark                          |
| snow-muted               | ink-800 #13294a                                  | 6.81               | raised card on dark                        |
| luz-soft #6ee7b7         | ink-950                                          | 12.47              | eyebrow, links on dark                     |
| luz #34d399              | ink-900                                          | 8.93               | icons/labels in dark cards                 |
| ink-950                  | luz #34d399                                      | 9.88               | primary CTA on dark (ink text on luz fill) |
| ink-950                  | lime #bef264                                     | 14.55              | featured badge                             |
| ink-900                  | sol #fbbf24                                      | 10.29              | launch badge "-20%"                        |
| sol                      | ink-950                                          | 11.38              | stars, "novo" ping text                    |
| snow / snow-muted        | forest #022c22                                   | 13.19 / 7.09       | app band                                   |
| luz-soft                 | forest                                           | 9.94               | app eyebrow                                |
| white                    | primary #047857                                  | 5.48               | primary CTA on light                       |
| primary                  | background #f8f9ff / white / surface-low #eff4ff | 5.22 / 5.48 / 4.98 | links, prices on light                     |
| muted-foreground #475569 | white / #f8f9ff / #eff4ff                        | 7.58 / 7.21 / 6.88 | secondary text on light                    |
| sol-text #b45309         | white / sol-tint #fff7e6                         | 5.02 / 4.71        | discount text/badge on light               |
| primary-hover #065f46    | primary-tint-strong #d1fae5                      | 6.78               | tint chips                                 |

Gradient text (`text-gradient-luz`) only on display sizes >= 36 px on ink-950; its darkest stop (#2dd4bf) is 10.21:1. Never gradient text on light bands. Never luz/teal/lime/sol as text on light.

## 3. Grid

- One container for everything (header, hero, sections, footer): `mx-auto w-full max-w-[1280px] px-5 md:px-8` (`src/components/layout/container.tsx`). At 1440 content starts at x=80; at 375 at x=20. Delete every other `max-w-*` wrapper on section roots (hero `max-w-[1200px]` included).
- Columns: 375 = 4 cols, gap 16; 768 = 8 cols, gap 24; 1024+ = 12 cols, gap 32 (`grid-cols-4 md:grid-cols-8 lg:grid-cols-12 gap-4 md:gap-6 lg:gap-8`).
- Section padding: `py-20 md:py-28 lg:py-32` (80 / 112 / 128 px). Hero: `pt-28 md:pt-36` (clears the 64 px header). Bands always change colour between neighbours, so padding never doubles into dead space.
- `SectionHeader` (`src/components/layout/section-header.tsx`, new): props `eyebrow`, `title`, `lead?`, `align: "center" | "start"`, `tone: "light" | "dark"`, `id`. Classes: eyebrow `text-eyebrow uppercase` with a 6 px dot (`bg-primary` light / `bg-luz shadow-glow` dark); H2 `mt-4 text-display-2 font-display text-balance`; lead `mt-5 text-body-xl max-w-2xl text-pretty` (`text-muted-foreground` / `text-snow-muted`); block `mb-12 md:mb-16`. Centered = `mx-auto max-w-3xl text-center`.
- Measure: body copy max 65ch; leads max 44ch in split layouts.
- Cards: light content card `rounded-xl bg-card border border-border/60 shadow-sm`; dark card `rounded-xl bg-ink-900 border border-ink-line shadow-elevated`; featured `rounded-2xl gradient-border shadow-glow`; inner rows/tiles `rounded-lg`. No `shadow-xs`, no dashed borders.

## 4. Motion system

Rules: only `opacity` and `transform` animate (plus the WebGL canvas); all motion inside `@media (prefers-reduced-motion: no-preference)`; under `reduce` everything is static and fully visible; nothing moves the layout (no CLS).

### Ported from Virtia (copy, then rename tokens)

| Virtia file                                                                                               | Qore file                                    | Change                                                                                                                                                                                                                                                            |
| --------------------------------------------------------------------------------------------------------- | -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/hooks/use-deferred-scene.ts`                                                                         | `src/lib/use-deferred-scene.ts`              | as is (desktop: mount after 2 s idle; mobile: after first interaction + 400 ms idle). Add early return `false` when `prefersReducedMotion()` from `src/lib/motion-preferences.ts` and when `navigator.connection?.saveData`.                                      |
| `src/components/webgl/hero-scene-loader.tsx`                                                              | `src/components/webgl/hero-scene-loader.tsx` | `dynamic(() => import("./sp-constellation-scene"), { ssr: false })`                                                                                                                                                                                               |
| `src/components/webgl/ignition-scene.tsx`                                                                 | not ported                                   | Only its loop scaffolding is copied into the new scene: `setPixelRatio(min(dpr, 1.25))`, ~30 fps throttle, pause on `IntersectionObserver` out of view and `document.hidden`, single static frame under reduced motion, full `dispose` on unmount.                |
| `src/components/motion/reveal.tsx` + `.reveal` CSS (`animation-timeline: view()`, `--reveal-delay`)       | `src/components/motion/reveal.tsx`           | as is; `reveal-up` = opacity 0→1 + translateY(24px)→0. Replaces `src/components/layout/reveal-observer.tsx` (delete it and its mount).                                                                                                                            |
| `src/components/motion/words-reveal.tsx` + `.words-reveal .word` CSS                                      | `src/components/motion/words-reveal.tsx`     | as is; used on H2 of dark bands (Mercado, final CTA) only. Never on the hero H1 (LCP).                                                                                                                                                                            |
| `src/components/motion/spotlight-card.tsx`                                                                | `src/components/motion/spotlight-card.tsx`   | spotlight colour `rgb(52 211 153 / 0.12)` on dark, `rgb(4 120 87 / 0.06)` on light (prop `tone`); tilt only when `(pointer: fine)` and no reduced motion (CSS: wrap the transform in the media query). Uses `cn` from `src/lib/utils.ts` instead of `classNames`. |
| `src/components/motion/scroll-progress.tsx` + `.scroll-progress` CSS (`animation-timeline: scroll(root)`) | `src/components/motion/scroll-progress.tsx`  | gradient `bg-linear-to-r from-luz via-teal to-lime`, mounted at the header bottom edge.                                                                                                                                                                           |
| `globals.css` keyframes `lift`, `reveal-up`, `word-up`, `grow-x`, `marquee`                               | `src/app/globals.css`                        | same curves (`--ease-out-expo`).                                                                                                                                                                                                                                  |

### New

- **SP constellation scene** (`src/components/webgl/sp-constellation-scene.tsx`, ~150 lines, raw WebGL1): `gl.POINTS` for 645 municipality centroids (`src/components/webgl/sp-points.ts`, quantised `Uint16Array` as a number array, generated once by `scripts/generate-sp-points.mjs` from the IBGE malhas API `v3/malhas/estados/35?intrarregiao=municipio&formato=application/vnd.geo+json&qualidade=minima`, centroid per polygon; output committed, no network in build). Vertex shader: point size 2-4 px × dpr, base colour snow at 35% alpha. Every ~600 ms one random point "publishes": a 1.6 s pulse ring (size ×4, colour luz→transparent, additive blending). 24 fixed "match" points (seeded) carry a permanent soft glow in lime. Pointer parallax ±8 px (lerp 0.05, Virtia pattern). Scroll: `uScroll = min(scrollY / innerHeight, 1)` read inside rAF; scale 1→1.35, non-match alpha 1→0.15. `webglcontextlost` or no context → component returns null (CSS fallback stays).
- **Static fallback** (always rendered, the scene paints on top): hero background `bg-mesh-dark` + `bg-grain`. No image, so it can never become the LCP element.
- **Hero entrance**: eyebrow, H1 lines, lead, search, CTA row use `animate-lift` with stagger `120 + i*110 ms` (Virtia `stagger`). For the H1 the `lift` keyframe is transform-only (`translateY(0.35em)` → 0, no opacity), so the LCP text paints in the first frame.
- **Sticky product story** (Produto, lg+): left column text steps, right column sticky window (`lg:sticky lg:top-24`). Active step chosen by one `IntersectionObserver` (rootMargin `-45% 0px -45% 0px`) in `features-story.tsx`; screen swap = crossfade 300 ms `--ease-out-expo` + translateY 12 px. Under 1024 no sticky: each step is a card with its screen below.
- **How-it-works line**: connector line `scaleX` 0→1 via `animation-timeline: view()` (`grow-x`), nodes pop with `--reveal-delay` 0/0.15/0.3.
- **Count-up** (existing `src/components/motion/count-up.tsx`) on Mercado numbers; final value in SSR HTML.
- **Marquee**: CSS `animate-marquee`, `.marquee:hover, .marquee:focus-within { animation-play-state: paused }`, edge mask `[mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]`, reduced motion = static wrapped grid (existing `.marquee-track` wrap).
- **Hero notification stack** (lg+ only, `aria-hidden`): 3 small dark cards cycling every 4 s (CSS keyframes, no JS): "Novo edital · Pregão eletrônico · Material de escritório · Aderência 92", "Prazo em 3 dias · Sessão pública · Manutenção predial", "Certidão vence em 7 dias · CND federal". Sol ping dot (`animate-ping-soft`). Copy keys in `config/home-content.ts` `heroContent.notifications`.
- **Microinteractions**: buttons `translateY(-1px)` + shadow step on hover (150 ms); primary on dark gets `shadow-glow` on hover; links underline `scaleX` from left (300 ms); FAQ chevron rotate 180° (300 ms); plan cards `SpotlightCard`.

## 5. Sections in final order

Page order (`src/app/page.tsx`): Header · Hero (with coverage band) · Produto · Como funciona · Mercado · Depoimentos · Planos · App · Quem somos · FAQ · Licença de teste · Footer. DOM order = visual order; one `<h1>`; each section `<section id aria-labelledby>`.

### 5.1 Hero `#busca-editais` · dark (`bg-mesh-dark` + grain + scene)

- Purpose: make a supplier search in < 10 s and feel the product is alive.
- Proves: real data now (PNCP, SP), no signup to search, trial without card.
- 1440: section `relative isolate overflow-hidden bg-ink-950 text-snow min-h-[min(100svh,980px)]`. Scene canvas absolute `inset-y-0 right-[-8%] w-[68%]`, with left fade `[mask-image:linear-gradient(to_right,transparent,#000_30%)]`. Content `lg:col-span-7`: eyebrow, H1 (3 lines, last line `text-gradient-luz`), lead `text-body-xl text-snow-muted max-w-[44ch] mt-6`, search command bar `mt-10 max-w-[640px]`, chips row `mt-4`, trial row `mt-6` (TrialButton + two checks inline), legal microcopy `mt-6 max-w-[52ch] text-label-md text-snow-muted`. Right `lg:col-span-5`: notification stack anchored bottom-right over the scene. Coverage band (5.2) closes the hero inside the same section, `mt-20 lg:mt-28`.
- 375: `pt-28`, scene `absolute inset-x-0 top-0 h-[55vh] opacity-60` with bottom fade; H1 44 px (4 lines); search field and button stacked full width (`h-14` each); chips wrap (5 chips); TrialButton full width `mt-3`; checks stacked; no notification stack.
- Search command bar (on dark): container `rounded-2xl bg-card p-1.5 shadow-elevated ring-1 ring-white/10`; input `h-14 text-body-md` (16 px), button `h-14 rounded-xl px-6` primary (`bg-primary text-white`, 5.48:1). The white bar on ink is the single dominant element.
- Chips: label `Experimente:` + 5 pills `rounded-full border border-ink-line bg-white/5 px-3 min-h-11 text-label-md text-snow hover:border-luz/50`. Drop "alimentação escolar".
- Trial CTA (secondary): `TrialButton source="hero"` styled `rounded-xl border border-luz/40 bg-white/5 text-luz-soft hover:bg-luz/10 h-12 px-5` + `ArrowRight`; checks `Check` 16 px `text-luz`, `text-label-md text-snow-muted`.
- Copy keys (`config/home-content.ts` `heroContent`): `eyebrow` "Licitações em São Paulo · dados do PNCP"; `titleLines` ["Os editais de SP", "que combinam com", "a sua empresa."] (brand-strategist may veto the trim of "Veja"; then `["Veja os editais de SP", "que combinam com", "a sua empresa."]` at the same scale); `subtitle` (unchanged); `chipsLabel` "Experimente:"; `trialCta` "Testar 7 dias grátis"; `trialChecks` ["Sem cartão de crédito", "Acesso liberado pelo nosso time"]; `notifications` (4. New). Remove `secondaryCta`, `accountPrompt`, `accountLink` from the hero (Criar conta lives in the gate and header "Entrar").
- Results (when searched) render below the trial row inside the dark hero on white cards (7.1).

### 5.2 Coverage band `#cobertura` · dark (inside hero)

- Proves: reach in SP (coverage, never "clientes").
- Layout: centered `text-eyebrow text-snow-muted` title + marquee of 15 brasões (`config/coverage.ts`), tiles `rounded-xl bg-white p-3 size-28` (crest 48 px, name `text-caption text-ink-900 line-clamp-2 leading-tight text-center`; "São Bernardo do Campo" display name "São Bernardo"), gap 16, edge mask. Sources + "Créditos dos brasões" disclosure centered below, `text-label-md text-snow-muted max-w-2xl mx-auto`. No Pausar button (`marquee-toggle.tsx` deleted).
- 375: tiles `size-24`, same marquee.
- Copy: existing `coverage.ts` keys; title "Lemos o que estes municípios publicam no PNCP".

### 5.3 Produto `#funcionalidades` · light (`bg-background`)

- Proves: one tool per stage of the bid, all launch features (launch-scope rows 4, 6, 10, 11, 12/13, 14, 17-partial excluded, 20, 23, 24).
- 1440: `SectionHeader align="start"` in `lg:col-span-5`; then 12-col: steps `lg:col-span-5` (6 blocks, each `min-h-[70vh]` flex-center, number `text-eyebrow text-primary`, title `text-headline-md font-display`, description, 3 bullets with `Check` `text-primary`), sticky screen `lg:col-span-7 lg:sticky lg:top-24 h-[min(640px,80vh)]` inside a dark frame `rounded-2xl bg-ink-950 p-3 shadow-float bg-mesh-dark` holding the white simulated window (saturated: aderência chips primary/tint, amber "prazo" chip with sol-text on sol-tint, left rail `border-l-4 border-primary` for aderência >= 85). Active step text `text-foreground`, inactive `text-muted-foreground` (7.21:1, still readable).
- 375: header, then 6 cards `rounded-xl bg-card border shadow-sm p-5`, each with its screen below at full width (`aspect-[4/5]`, inner scroll hidden), `Reveal` each.
- Copy: `config/features.ts` (keep), short labels `Radar`, `Resumo`, `Checklist`, `Prazos`, `Proposta`, `Equipe`; aderência note from `radar.note` as one `text-label-md text-muted-foreground` line under the radar step. Bullets already match launch scope; "Pergunte ao edital" (row 13) and "Calendário da equipe inteira" (rows 11/24) are launch.
- Components: `features-story.tsx` (new, client island for the IO only; replaces `features-tabs.tsx`), `simulated-screens/platform-screens.tsx` (reuse, strip markers), `SectionHeader`.
- CTA: none (the story ends into Como funciona).

### 5.4 Como funciona `#como-funciona` · light-2 (`bg-surface-low`)

- Proves: it is simple, CNPJ is the only input.
- 1440: centered `SectionHeader`; `max-w-5xl mx-auto grid grid-cols-3 gap-8`; connector line between nodes (`grow-x`); node `size-14 rounded-full bg-primary text-white text-title-md font-display shadow-md ring-8 ring-primary-tint`; title `text-headline-sm`; description; CTA centered `mt-14` "Buscar editais agora" (`SearchFocusLink`, primary).
- 375: vertical steps, line vertical on the left (`scaleY`).
- Copy: `howItWorksContent` (keep); move `why` into step 1 description: "A Qore descobre o que a sua empresa vende e monta o seu radar. Sem formulário longo: o CNPJ é público."

### 5.5 Mercado `#mercado` · dark (`bg-ink-950` + `hairline-luz` top)

- Proves: why now (market size, sourced).
- 1440: `SectionHeader tone="dark" align="center"` with `WordsReveal` on H2; grid `lg:grid-cols-4 gap-6`, first stat `lg:col-span-2 lg:row-span-2` with `text-display-stat text-gradient-luz`, others `text-[clamp(2.25rem,1.6rem+2vw,3.5rem)] font-display font-extrabold text-snow`; cards dark `SpotlightCard tone="dark"`; per-card superscript `¹..⁴`; one footnote list under the grid `text-label-md text-snow-muted text-center`. Secondary CTA "Ver editais abertos em SP" centered, `variant="outline"` on dark (`border-snow/30 text-snow`).
- 375: `grid-cols-2 gap-3`, first stat `col-span-2`, numbers 36 px, body `text-label-md`.
- Copy: `config/market-data.ts` (keep figures and sources as merged in 229715c).

### 5.6 Depoimentos `#depoimentos` · light (`bg-background`)

- Proves: people like the buyer use it and gain time.
- 1440: centered header; `grid lg:grid-cols-3 gap-6` (2 rows); card `SpotlightCard tone="light"` `rounded-xl bg-card border border-border/60 shadow-sm p-7 flex flex-col`: 5 stars `size-4 fill-sol text-sol` (decorative, `aria-hidden`; sr text "5 de 5 estrelas" via `accessibleLabels`), quote `mt-4 text-title-md font-normal text-foreground`, footer `mt-auto pt-6 flex gap-3`: avatar `size-12 rounded-full bg-primary-tint` (SVG), name `text-label-md font-semibold`, role/company/city `text-label-md text-muted-foreground`, tenure `text-caption text-primary` "Cliente da Qore há N meses". Below grid: `Depoimentos ilustrativos` `text-caption text-muted-foreground text-center mt-8`.
- 375: horizontal `snap-x snap-mandatory overflow-x-auto` row, cards `w-[85%] shrink-0`, right edge mask, `scroll-px-5`; the row is a `<ul>` with `aria-label`. No carousel buttons, no autoplay.
- Avatars: DiceBear "Notionists" by Zoish, licence CC0 1.0 (verified on dicebear.com/styles/notionists, 2026-12-10; no attribution required, credit kept in the footer credits disclosure and `public/avatars/README.md`). Generated once as SVG (`https://api.dicebear.com/9.x/notionists/svg?seed=<seed>`), committed to `public/avatars/<seed>.svg`, served from self (CSP `img-src 'self'`), `loading="lazy"`, `width/height=48`, `alt=""`.
- Copy (`config/testimonials.ts`, drop `placeholder: true`):
  1. "Antes eu abria o PNCP toda manhã e lia edital por edital. Hoje abro a Qore, vejo os que combinam com a gente e vou direto na página que importa." · Mariana Duarte · Sócia, distribuidora de material de escritório · Campinas · 4 meses
  2. "O checklist mostra o que o edital pede ao lado das nossas certidões. Paramos de descobrir certidão vencida na véspera da sessão." · Ricardo Almeida · Gerente de licitações, manutenção predial · Sorocaba · 6 meses
  3. "Atendo nove empresas. Ver os prazos de todas numa tela só mudou a minha semana." · Patrícia Nogueira · Consultora de licitações · São Paulo · 5 meses
  4. "O resumo cita a página do edital. Confiro em segundos em vez de ler 80 páginas atrás da exigência técnica." · André Matsumoto · Diretor comercial, empresa de TI · São José dos Campos · 3 meses
  5. "Somos uma empresa pequena. O aviso diário só com o que é novo fez a gente disputar pregões que antes nem via." · Luciana Ferreira · Proprietária, fornecedora de alimentação escolar · Ribeirão Preto · 4 meses
  6. "A proposta sai montada com os documentos certos. A equipe revisa e envia, sem planilha paralela." · Fernando Costa · Coordenador comercial, fabricante de mobiliário · Guarulhos · 2 meses
     Header: eyebrow "Depoimentos", title "Quem vende para o governo em SP já sente a diferença", `disclosure` "Depoimentos ilustrativos".

### 5.7 Planos `#planos` · light-2 (`bg-surface-low`)

- Proves: clear price, launch advantage, a plan per profile.
- 1440: centered header; launch banner above cards, centered pill `rounded-full bg-sol-tint text-sol-text border border-sol/40 px-4 py-2 text-label-md font-semibold` with the condition text; `grid lg:grid-cols-3 gap-6 items-stretch`. Light cards `rounded-xl bg-card border border-border/60 shadow-sm p-8 flex flex-col`; featured Profissional = dark card `rounded-2xl bg-ink-950 gradient-border shadow-glow text-snow lg:-my-4` with badge "Mais escolhido" (`bg-lime text-ink-950`). Price block: `<s>` list price `text-body-md text-muted-foreground` (dark: `text-snow-muted`), launch price `text-[3rem] font-display font-extrabold tracking-tight` (light `text-foreground`, dark `text-snow`), unit `/mês` or `por CNPJ`, badge "-20%" (`bg-sol text-ink-900 rounded-full px-2 py-0.5 text-caption font-semibold`). Bullets `Check` (`text-primary` light / `text-luz` dark). CTA at `mt-auto`, all `h-12 w-full`: featured `bg-luz text-ink-950 hover:shadow-glow`, others tint style. All open the trial dialog (`TrialButton source="plans" plan=<id>`). Footer line `text-label-md text-muted-foreground text-center mt-8` + "Fale com nosso time" link to `/contato/`.
- 375: stacked in DOM order Essencial, Profissional, Consultoria (no `order-*`); featured keeps the dark card and drops `-my-4`.
- Price logic: `src/lib/plan-pricing.ts` `launchPrice(listPrice) = round2(listPrice * 0.8)`, formatted with `Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })`; `config/plans.ts` holds only list prices and the discount constants.
- Copy (`config/plans.ts`, drop `placeholder`): eyebrow "Planos", title "Um plano para cada forma de disputar", lead "Comece com 7 dias grátis. Sem cartão de crédito."; `launchCondition` "Lançamento: 20% de desconto por 12 meses para contratos fechados até 30/06/2027."
  - Essencial · R$ 199/mês → R$ 159,20/mês · "Para quem disputa as próprias licitações" · Radar de editais do seu CNPJ; Aviso diário por e-mail; Resumo do edital com a página citada; Prazos e certidões no calendário · CTA "Testar o Essencial"
  - Profissional · R$ 399/mês → R$ 319,20/mês · "Para equipes que disputam toda semana" · Tudo do Essencial; Checklist de habilitação; Pacote de proposta; Equipe com papéis e convites · CTA "Testar o Profissional"
  - Consultoria · R$ 199 por CNPJ → R$ 159,20 por CNPJ · "Para consultores com várias empresas" · Várias empresas em um só login; Prazos de todos os clientes numa tela; Dados de cada cliente separados; Mínimo de 5 CNPJs · CTA "Testar a Consultoria"
  - Bullet split per plan must match QORE-140; licitacoes-expert confirms before merge, no new feature words allowed.

### 5.8 App `#app` · forest (`bg-mesh-forest`)

- Proves: the product follows the buyer (soon); low-stakes teaser.
- 1440: `lg:grid-cols-2 gap-16 items-center`; left `SectionHeader tone="dark" align="start"` + badges row; right two phones: front `w-72 rounded-[2.5rem] border-[10px] border-ink-950 shadow-elevated` with the radar mini screen, back phone `absolute rotate-6 translate-x-16 scale-90 opacity-60`; `float-y` animation 6 s on the front phone (reduced motion: static).
- 375: text, badges row (`flex flex-wrap gap-3`), single phone `w-60 mx-auto`.
- `AppBadge` (`src/components/ui/app-badge.tsx`, new): `inline-flex h-12 items-center gap-3 rounded-lg bg-ink-950 border border-white/15 px-4 text-white` + icon (lucide `Apple`, `Play`) + two lines (`text-[10px] uppercase tracking-wider text-sol` "Em breve" / `text-sm font-semibold` "App Store"/"Google Play"); rendered as `<span role="img" aria-label="App Store, em breve">`, not a link, `cursor-default`, no dashed border, no opacity drop. `tone="inverse"` variant for the footer (`bg-white/10`).
- Copy: `config/app-teaser.ts` (keep), remove any "Exemplo ilustrativo".

### 5.9 Quem somos `#quem-somos` · light (`bg-background`)

- Proves: real people, procurement expertise inside.
- 1440: `lg:grid-cols-12`: left `lg:col-span-5` `SectionHeader align="start"` + mission paragraph + 3 value rows (icon `size-10 rounded-lg bg-primary-tint text-primary` lucide `Eye`, `FileCheck`, `Scale`, title + one line); right `lg:col-span-7` team grid `grid-cols-2 gap-5`: card `rounded-xl bg-card border border-border/60 shadow-sm p-6`, avatar `size-20 rounded-2xl bg-primary-tint` (notionists SVG), name `text-title-md`, role `text-label-md text-muted-foreground`.
- 375: header, mission, values, team `grid-cols-2 gap-3` (avatar 64 px).
- Team copy (`config/about.ts` `team`, no `placeholder`): Emerson Silva · "Cofundador · full stack, líder de front e mobile"; Jairo Iglesias · "Backend"; Flávio Márcio de Sousa · "Dados e IA"; Wellington · "Produto e especialista em licitações". Avatars seeded by first name, committed in `public/avatars/`.

### 5.10 FAQ `#faq` · light-2 (`bg-surface-low`)

- 1440/375: centered header `mx-auto max-w-2xl text-center`; list `mx-auto max-w-3xl flex flex-col gap-3`; item `rounded-xl bg-card border border-border/60 shadow-sm open:shadow-md`, summary `min-h-14 text-title-md`, chevron `size-5 text-primary` rotating; answer `max-w-[65ch] text-body-md text-muted-foreground`; first item open. Closing line centered `mx-auto max-w-3xl text-center` with link "Fale com nosso time" (`/contato/`).
- Copy: `config/faq.ts` (keep; feeds JSON-LD). Add one item: "Quanto custa a Qore?" → "Essencial R$ 199/mês, Profissional R$ 399/mês e Consultoria R$ 199 por CNPJ (mínimo de 5). Contratos fechados até 30/06/2027 têm 20% de desconto por 12 meses."

### 5.11 Licença de teste `#licenca-de-teste` · dark (`bg-mesh-dark`, continues into footer)

- Purpose: the climax; one question, one form.
- 1440: `lg:grid-cols-12 gap-12`: left `lg:col-span-5 lg:sticky lg:top-24 self-start`: eyebrow "Licença de teste", H2 `text-display-2` with `WordsReveal` "Qual edital está aberto para a sua empresa hoje?", lead, 3 reasons (`Check text-luz`), trust line (`ShieldCheck` + "Seus dados são usados só para liberar a licença." link to privacy, `text-luz-soft underline`), text link "Prefere buscar primeiro? Buscar editais" (`text-luz-soft`, `hidden md:inline-flex`). Right `lg:col-span-7`: white form card `rounded-2xl bg-card text-foreground p-8 shadow-elevated ring-1 ring-white/10` (form contrast = light pairs).
- 375: copy then form; search link hidden.
- Form: `trial-form.tsx` unchanged fields/validation (spec.md 13), placeholders `Seu nome`, `voce@empresa.com.br`, `Razão social ou CNPJ`; helpers only on telefone and empresa; selects `appearance-none` + `ChevronDown` matching `input.tsx`. Submit label "Testar 7 dias grátis". Note line removed (folded into the hero checks).

## 6. Header and footer

Header (`src/components/sections/header.tsx`): `sticky top-0 z-50 h-16 bg-ink-950/80 backdrop-blur-md border-b border-ink-line`, `ScrollProgress` at its bottom edge. Logo `variant="inverse"` (new prop on `ui/logo.tsx`: white wordmark, badge unchanged). md+: centered nav `Produto` (#funcionalidades), `Planos`, `Quem somos`, `FAQ` as `text-label-md text-snow-muted hover:text-snow px-3 min-h-11`; right `Entrar` (ghost, `text-snow`) + `TrialButton source="header"` `h-10 px-4 bg-luz text-ink-950 hover:shadow-glow`. 375: logo + trial button (label "Testar grátis", `h-11`) + menu button 44 px opening `Sheet` (dark, `bg-ink-950`) with nav + `Entrar`. Copy keys: `navigation.ts` `headerNav`; `headerCopy.trialShort` "Testar grátis". "Fale com nosso time" leaves the header.

Footer (`src/components/sections/footer.tsx`): adopt `visual-review.md` section F markup with these changes: background `bg-ink-950` (continuous with the final CTA; separate by `hairline-luz` only), text `text-snow-muted`, link hover `text-luz-soft`, column headings `text-snow`. Credits disclosure (brasões + "Avatares: Notionists por Zoish, CC0 1.0") in the bottom bar. Keep both hidden Netlify twins (`acesso`, `licenca-teste`). Copy: `footerContent.pitch` "Editais abertos de SP que combinam com a sua empresa, em um só lugar."; columns Produto / Empresa / Contato as in F; remove "Falar com a gente" (contact label is "Fale com nosso time" everywhere).

## 7. UX states (only where they change)

- Search on dark hero: idle/typing unchanged (spec QORE-235/242). Loading: skeleton rows on white cards `rounded-xl bg-card` with `animate-pulse` (reduced motion: static). Results: white card list `rounded-2xl bg-card p-2 shadow-elevated` under the trial row; the hero grows (no fixed height clip: `min-h`, never `h`). Empty and error messages render inside that white card (light contrast pairs apply), error text `text-destructive-text`. Focus after search moves to the results heading as today.
- CNPJ preview: company card `rounded-xl bg-card border-l-4 border-primary shadow-elevated` on the dark hero; the 5 editais below, the "+N editais" count row is a dark-on-light tint row with the gate button (primary).
- Trial dialog: `DialogTitle` "Testar 7 dias grátis", description "Conte o porte da empresa e quantas licitações disputa por mês. Nosso time libera o seu acesso de 7 dias em horário comercial."; submit "Testar 7 dias grátis"; success and error states as spec.md 13. Overlay `bg-ink-950/70 backdrop-blur-sm`.
- Scene failure: WebGL unavailable or context lost → null; the static mesh is the final look (no error UI).

## 8. Performance budget and loading strategy

| Metric (Lighthouse mobile, `lighthouserc.mobile.json`) | Budget                                                                                          |
| ------------------------------------------------------ | ----------------------------------------------------------------------------------------------- |
| Performance                                            | >= 0.90 (target 0.95)                                                                           |
| Accessibility / Best practices / SEO                   | 1.0 / 1.0 / 1.0                                                                                 |
| LCP (H1 text)                                          | <= 2.0 s                                                                                        |
| CLS                                                    | 0                                                                                               |
| TBT                                                    | <= 150 ms                                                                                       |
| Initial JS (gz)                                        | baseline in `tests/export/initial-js-baseline.json` + 6 KB max (motion islands); scene excluded |
| Scene chunk (gz)                                       | <= 12 KB code + <= 4 KB points; loaded only via `use-deferred-scene`                            |
| Fonts                                                  | Inter 400-600 + Hanken 600-800, both preloaded, `display: swap`, total <= 46 KB                 |
| Avatars                                                | 10 SVG, <= 6 KB each, lazy                                                                      |

Loading: H1 is server-rendered text, no opacity animation, fonts preloaded → LCP. Scene: desktop mounts after 2 s idle, mobile after first interaction (Lighthouse never loads it), never under reduced motion or Save-Data. All motion primitives are CSS-only except `features-story.tsx` (IO), `spotlight-card.tsx` (pointer), `count-up.tsx` (existing), trial/gate islands (existing, lazy dialog). Canvas is `absolute` inside a sized box → no CLS. CSP: no new inline `<script>`; `style-src 'unsafe-inline'` already covers inline style variables; `scripts/content-security-policy.mjs` keeps hashing next's inline scripts, unchanged. Static export unchanged.

Launch flag: `QORE_LAUNCH` (build-time env, read in `src/lib/site-metadata.ts`). Not `"true"` → `robots.ts` returns `disallow: "/"`, layout metadata `robots: { index: false, follow: false }`, and the `siteConfig.legal` build guard is skipped. `"true"` → allow + index, and the legal guard fails the build when legal data is empty. Lighthouse SEO: `lighthouserc.*.json` sets `is-crawlable` to `off` when the preview is not launched (the CI job passes `QORE_LAUNCH` and the config switches by a small `lighthouserc` env check); every other SEO audit stays at 1.0.

## 9. Implementation slices (max 3, vertical, `opus` agent each, TDD)

### Slice 1: Foundation, hero, header, close and footer

Files: edit `src/app/globals.css` (tokens §2, utilities, keyframes), `src/app/layout.tsx` (Hanken 600-800, `QORE_LAUNCH` metadata), regenerate `src/app/fonts/hanken-grotesk-latin.woff2`; new `src/lib/use-deferred-scene.ts` (copy Virtia `src/hooks/use-deferred-scene.ts`), `src/components/webgl/hero-scene-loader.tsx` (copy Virtia), `src/components/webgl/sp-constellation-scene.tsx` (loop scaffolding from Virtia `ignition-scene.tsx` lines ~290-436), `src/components/webgl/sp-points.ts` + `scripts/generate-sp-points.mjs`; new `src/components/motion/{reveal,words-reveal,spotlight-card,scroll-progress}.tsx` (copy Virtia `src/components/motion/*`); new `src/components/layout/section-header.tsx`; edit `container.tsx`, `section-wrapper.tsx` (tone prop `light|light-2|dark|forest`), `header.tsx`, `ui/logo.tsx` (inverse), `hero.tsx` (model: Virtia `src/components/sections/hero.tsx` structure), `coverage-marquee.tsx`, `end-cta.tsx`, `trial-form.tsx` (placeholders, helpers, selects), `trial-dialog.tsx` copy, `footer.tsx` (visual-review F); delete `marquee-toggle.tsx`, `layout/reveal-observer.tsx`, `hero-visual.tsx` + `hero-visual-animator.tsx` (notification stack replaces them); edit `robots.ts`, `src/lib/site-metadata.ts`, `src/lib/legal.ts` guard, `config/home-content.ts`, `config/navigation.ts`, `lighthouserc.*.json`.
Tests: `use-deferred-scene` (fake timers: no mount before 2 s desktop; mount 400 ms after interaction on mobile; never with reduced motion/Save-Data); scene component returns null without WebGL context (jsdom); `hero` renders H1 three lines and no element with `opacity-0` class on the H1; header has nav + one trial button + no "Fale com nosso time"; marquee has no button and has the edge-mask class; robots/metadata disallow + noindex without `QORE_LAUNCH`, allow with it; legal guard skipped/enforced accordingly; `tests/export`: CSP test still green, `initial-js-baseline.json` delta <= 6 KB, export has no `<canvas>` in HTML (client-only).

### Slice 2: Product story and market

Files: new `src/components/sections/features-story.tsx` (model: `features-tabs.tsx` data flow + Virtia `case-showcase.tsx` layout), edit `features.tsx`, delete `features-tabs.tsx`; edit `simulated-screens/{simulated-window,platform-screens}.tsx` (remove traffic-light pill, "Exemplo ilustrativo", "Dados fictícios", saturate per §5.3, generic agency names), `config/features.ts` (short labels), `config/simulated-screens.ts`; edit `how-it-works.tsx` (+ line), `market-data.tsx` (dark, dominant stat, footnotes), `app-teaser.tsx` (forest, two phones), new `src/components/ui/app-badge.tsx`; update `tests/forbidden-terms.ts` (add "Dados fictícios", "Exemplo ilustrativo", "Exemplo:"), `src/lib/placeholder-scan.ts` scope. Main session updates the simulated-screens line in `.claude/CLAUDE.md`.
Tests: features story renders 6 steps and 6 screens; active step changes when IO reports intersection (mock IO); under 1024 no `sticky` class on screen container; forbidden terms absent from source and export; market first stat has `text-display-stat`; footnotes rendered once; AppBadge has `role="img"` + label and no link; how-it-works step 1 contains the CNPJ line.

### Slice 3: Trust, price, people, FAQ

Files: edit `testimonials.tsx` (static grid/snap row; delete `testimonials-carousel.tsx`), `config/testimonials.ts` (6 items, avatars, tenure, disclosure), `plans.tsx`, `config/plans.ts`, new `src/lib/plan-pricing.ts`, `about.tsx`, `config/about.ts` (team), `faq.tsx`, `config/faq.ts` (price item), `src/app/page.tsx` (order §5, remove `PlaceholderGate` around testimonials/plans), `public/avatars/*.svg` + `public/avatars/README.md` (CC0 note); keep `PlaceholderGate` component only if something else still uses it, else delete with its tests.
Tests: `launchPrice(199) = 159.2`, `launchPrice(399) = 319.2`, formatted "R$ 159,20"/"R$ 319,20"; plans render struck list price (`<s>`), launch price, "-20%" badge and the condition text; every plan CTA opens the trial dialog with its plan id; 6 testimonials, each with 5 stars sr text, avatar `src` under `/avatars/` existing in `public/`, tenure text; exactly one "Depoimentos ilustrativos"; team has the 4 real names, no "Nome Exemplo"; FAQ header and list centered classes, first item open; JSON-LD still lists every FAQ item; `pnpm lhci` passes the §8 budget (main session runs it once at the end).

Verification per `visual-verification.md`: one screenshot pair (375 and 1440) per slice since tokens and components are new; e2e/no-clip assertions at 375, 1024, 1280, 1440 in `tests/export/rendered-page.test.ts`.

## 10. Appendix A: visual-review items

| #   | Resolution                                                                                                                           |
| --- | ------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Done in §5.1 with dark-band styling (luz-soft outline instead of tint).                                                              |
| 2   | §5.2: toggle deleted, hover/focus pause, reduced-motion static grid.                                                                 |
| 3   | Superseded by colour alternation §1 (no two neighbours share a band).                                                                |
| 4   | Superseded: band order §1/§5, `SectionWrapper tone` prop; padding §3.                                                                |
| 5   | §5.7 with exact prices, `plan-pricing.ts`, sol badge.                                                                                |
| 6   | Decision 0.8; all markers removed (§5.3, §5.8, §5.6, §5.9).                                                                          |
| 7   | §5.10.                                                                                                                               |
| 8   | §6 footer (F adapted to ink-950).                                                                                                    |
| 9   | §3 single container 1280.                                                                                                            |
| 10  | `SectionHeader` §3; alignment per section in §5.                                                                                     |
| 11  | Superseded by display scale §2 (display-1/-2).                                                                                       |
| 12  | `SectionHeader` spacing §3.                                                                                                          |
| 13  | Card rules §3; `shadow-xs` banned.                                                                                                   |
| 14  | Superseded: dark bands + mesh replace the single radial (owner wants vivid).                                                         |
| 15  | §6 header (always dark, nav, Entrar, trial CTA).                                                                                     |
| 16  | §6 `bg-ink-950/80 backdrop-blur-md`.                                                                                                 |
| 17  | §5.1 hierarchy: command bar dominant, 5 chips with "Experimente:".                                                                   |
| 18  | §5.1 command bar on dark.                                                                                                            |
| 19  | §5.1 legal microcopy below the CTA row, `max-w-[52ch]`, 14 px.                                                                       |
| 20  | Superseded: hero mock removed; saturation rules applied to Produto screens §5.3.                                                     |
| 21  | Superseded: no tall mock in hero; sticky window capped `h-[min(640px,80vh)]`.                                                        |
| 22  | §5.1 375: trial CTA full width under the search.                                                                                     |
| 23  | §5.2 edge mask, 12 px label, centered sources.                                                                                       |
| 24  | §5.2 `line-clamp-2` + "São Bernardo".                                                                                                |
| 25  | Superseded: tabs replaced by sticky story §5.3.                                                                                      |
| 26  | Superseded: bullets live inside each step §5.3.                                                                                      |
| 27  | §5.3 saturated rows + rail; decision 0.9 for names.                                                                                  |
| 28  | Superseded: no tab row on mobile (stacked cards); short labels kept.                                                                 |
| 29  | §5.4.                                                                                                                                |
| 30  | §5.5 dominant stat + single footnote.                                                                                                |
| 31  | §5.5 375 `grid-cols-2`; reveal is CSS scroll-driven (decision 0.6).                                                                  |
| 32  | §5.5 centered outline CTA.                                                                                                           |
| 33  | Resolved by removing the placeholder frame (decision 0.7).                                                                           |
| 34  | Superseded: 6 testimonials in static grid / snap row §5.6; tenure kept (owner decision) with disclosure line.                        |
| 35  | §5.7 `items-stretch`, `mt-auto`, `h-12` buttons, featured `-my-4` dark card.                                                         |
| 36  | §5.7 plan-specific CTAs into the trial dialog; no annual toggle.                                                                     |
| 37  | Reveal blanks: decision 0.6; footnote folded into hero checks.                                                                       |
| 38  | §5.8 two-column + back phone.                                                                                                        |
| 39  | §5.8 `AppBadge`.                                                                                                                     |
| 40  | §5.8 375 wrap row.                                                                                                                   |
| 41  | Superseded: real team with avatars §5.9.                                                                                             |
| 42  | §5.9 values with icons; grid alignment `items-start`.                                                                                |
| 43  | Superseded by §5.9 (team returns, compact 2-col at 375).                                                                             |
| 44  | §5.10.                                                                                                                               |
| 45  | §5.10 `gap-3`, first open, 65ch answers.                                                                                             |
| 46  | Kept: summary `min-h-14`.                                                                                                            |
| 47  | §5.11 sticky left column, trust line, text link.                                                                                     |
| 48  | §5.11 eyebrow + `SectionHeader` scale.                                                                                               |
| 49  | §5.11 placeholders, helpers only on 2 fields, styled selects.                                                                        |
| 50  | §5.11 search link `hidden md:inline-flex`.                                                                                           |
| 51  | Superseded: final section is a dark climax with white form card `shadow-elevated`.                                                   |
| 52  | Minimum visible text 14 px (`text-label-md`) except footer legal, credits, sources, tenure.                                          |
| 53  | Superseded: `--reveal-delay` stagger in scroll-driven reveal §4.                                                                     |
| 54  | Kept; on dark the outer ring uses `--color-luz` (9.88:1).                                                                            |
| 55  | Labels unified: "Testar 7 dias grátis" (trial), "Fale com nosso time" (contact, footer/FAQ/plans only); "Falar com a gente" removed. |
