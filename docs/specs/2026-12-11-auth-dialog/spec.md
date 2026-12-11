# QORE-254: Auth dialog (create account / sign in), mocked

Owner request (2026-12-11): the access gate ("Receba o acesso com a lista da sua empresa", e-mail waitlist) looks bad and is the wrong mechanic. Visitors must be sent to create an account or sign in, with Google, or with e-mail/CNPJ and password, and land in the panel. Auth is mocked until qore-api auth is live (QORE-255 publishes a panel demo as the landing target).

## 0. Decisions

1. **One dialog for every access intent.** These all open the same `AuthDialog`:
   - Results gate "Quero acesso e a lista".
   - Tender page "Acompanhar este edital".
   - Header "Entrar" (tab Entrar).
   - Header/hero/plans/final CTA "Testar grátis" (tab Criar conta, plan carried).

   The separate trial dialog (porte + licitações/mês) is retired. Qualification moves to panel onboarding. Two modals for the same intent is the worst UX.

2. **Tabs, not pages:** "Criar conta" | "Entrar" (Radix Tabs from `radix-ui`, already installed). Default tab by intent: `signin` from "Entrar", `signup` otherwise.
3. **Google first, then e-mail.**
   - "Continuar com Google" sits on top. White button, official multicolor G as inline SVG, label per Google branding guidelines.
   - Below it, a divider "ou com e-mail".
   - No Google SDK is loaded (mock): zero third-party JS.
4. **No gov.br button.** Login Único is not offered to private SaaS (qore-api/docs/studies/2026-12-10-govbr-integration.md §2).
5. **Sign in by e-mail or CNPJ.** A single identifier field, "E-mail ou CNPJ", plus Senha:
   - Input containing `@` is treated as an e-mail.
   - Otherwise the field is normalized as a CNPJ (alphanumeric CNPJ allowed) and the mask is applied as the user types.
   - Invalid CNPJ check digits produce an inline error.
6. **Sign-up fields:**
   - Nome.
   - E-mail.
   - CNPJ: prefilled from the search or company card, editable, optional only when the intent has no company.
   - Senha.
   - Repetir senha.
7. **Password policy (shared by signup and the future panel):**
   - At least 8 characters.
   - At least 1 uppercase letter.
   - At least 1 lowercase letter.
   - At least 1 number.
   - At least 1 symbol.
   - Not in a 20-entry common-password list.
   - Must not contain the e-mail local part.
8. **Password feedback:**
   - Live checklist under the field, each rule turning green as it is met, with `aria-live=polite` reading only the change.
   - 4-step strength bar computed from the rules, no `zxcvbn` (bundle).
   - "Repetir senha" shows a match or mismatch state once typed.
   - Show/hide toggle on both password fields.
9. **Mock behaviour.**
   - Submit validates, shows a loading state of about 600 ms on the button, then:
     - If `siteConfig.appUrl` is set: navigate. Signup goes to `${appUrl}/onboarding?cnpj=<digits>&plan=<plan>`, signin and Google go to `${appUrl}/`.
     - If it is not set: a success view replaces the form.
       - Signup: "Conta criada" with the next step and "Voltar aos editais".
       - Signin: "Tudo certo".
   - **The password never leaves memory:** no storage, no network, no form post.
10. **Lead capture is kept.** On signup submit the dialog still posts the Netlify form `acesso` with `nome`, `email`, `cnpj`, `plano`, `origem`, and never the password. Production keeps receiving leads while auth is mocked. Failure to post does not block the success view, and the error is not shown to the visitor.
11. **"Esqueci minha senha"** (signin tab): inline sub-view with an e-mail or CNPJ field, then "Se existir uma conta, enviamos um link para redefinir a senha." Always the same message, with no account enumeration.

## 1. Layout

- **Header:**
  - Context block: the company (name + masked CNPJ), or the tender title (2-line clamp), or the plan name.
  - Then one benefit line, "Veja a lista completa com a aderência de cada edital."
  - Close X (44 px).
- **Spacing and inputs:**
  - Padding 24 px (20 px at 375). Helper and legal text never touch the edges.
  - Inputs are 48 px high with a 16 px font, labels above, and helper text below at 8 px.
  - Primary button full width, 48 px.
- **Desktop:** centered dialog, max-width 440 px, square corners (matches the hero search), `ink-950` overlay at 70% with backdrop blur.
- **Mobile (<640 px):**
  - Full-height sheet (`100dvh`).
  - Sticky footer holding the primary button.
  - Fields scroll above the footer, and the keyboard never hides the active field (`scrollIntoView` on focus).
- **Legal line under the button:** "Ao criar a conta, você concorda com os Termos e a Política de Privacidade." Terms link to /privacidade/ until a terms page exists.

## 2. Copy (pt-BR, `src/config/auth-dialog.ts`)

- Tabs: "Criar conta", "Entrar".
- Google button: "Continuar com Google".
- Divider: "ou com e-mail".
- Labels: Nome, E-mail, CNPJ, Senha, Repetir senha, "E-mail ou CNPJ".
- Rules: "8 caracteres ou mais", "Uma letra maiúscula", "Uma letra minúscula", "Um número", "Um símbolo (!@#$…)".
- Strength levels: Fraca, Razoável, Boa, Forte.
- Errors:
  - "Digite seu nome."
  - "Digite um e-mail válido."
  - "Confira o CNPJ: os dígitos não batem."
  - "A senha não cumpre as regras acima."
  - "As senhas não são iguais."
  - "Digite seu e-mail ou CNPJ."
  - "Digite sua senha."
- Buttons: "Criar conta grátis", "Entrar". Loading text: "Criando conta…" and "Entrando…".
- Forgot password: "Esqueci minha senha" / "Enviar link" / the fixed message from decision 11.
- Success views: "Conta criada" / "Seu teste de 7 dias começou. Vamos montar o radar da sua empresa." / "Tudo certo".

## 3. UX states and edge cases

- **Validation:** on blur per field, and on submit. On submit, focus moves to the first invalid field and an error summary is announced (`role=alert`).
- **Double submit:** the button is disabled while loading.
- **Closing:** Escape or the X during loading cancels the timer and closes. Reopening restores the tab and the typed name/e-mail/CNPJ, but never the passwords.
- **Back gesture on mobile:** closes the sheet; one history entry is pushed on open.
- **Switching tabs:** the e-mail or CNPJ carries over (the e-mail becomes the identifier). Passwords are cleared.
- **Paste:** a CNPJ with punctuation is normalized.
- **Autofill:** `autocomplete` is set to name, email, organization (CNPJ), new-password (both signup password fields), username (identifier) and current-password (signin password).
- **Reduced motion:** no slide; fade only.

## 4. Performance

- The dialog stays a dynamic import, loaded on the first CTA hover/focus or click (prefetch on pointerenter), and is never in the home first-load JS.
- No new dependencies. The password rules and the CNPJ check digits live in a small pure module, `src/lib/credentials.ts`, reusing the existing CNPJ validator if present.
- Home mobile Lighthouse performance stays ≥ 0.96, and the dialog chunk is ≤ 12 kB gzip.

## 5. Tests (TDD)

- **`credentials.ts`:** each rule, the strength score, the common-password list, e-mail-local-part rejection, identifier detection (e-mail vs CNPJ, alphanumeric), CNPJ check digits.
- **`AuthDialog`:**
  - Default tab per intent.
  - Context header per intent.
  - Live checklist.
  - Mismatch error.
  - Focus to the first invalid field.
  - Loading and double submit.
  - Navigation URL with and without `appUrl`.
  - Success view.
  - Netlify lead post without the password (assert the request body).
  - Forgot-password message is identical for any input.
  - Escape cancels.
  - Tab switch carries the e-mail.
- **Export tests:** the `acesso` form is detected with the new fields; the trial dialog and its form are gone; no `password` field is in any Netlify form.
- **Forbidden-terms test** still passes.
