import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { AuthButton } from "../auth-button";

describe("AuthButton", () => {
  it("opens the auth dialog on the signup tab with the plan, without navigating", async () => {
    const user = userEvent.setup();
    const before = window.location.href;
    render(
      <AuthButton cta="plan" context={{ plan: "profissional" }}>
        Testar o Profissional
      </AuthButton>
    );
    const trigger = screen.getByRole("button", { name: "Testar o Profissional" });
    expect(trigger).toHaveAttribute("data-cta", "plan");
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    await user.click(trigger);
    const dialog = await screen.findByRole("dialog");
    expect(screen.getByRole("tab", { name: "Criar conta", selected: true })).toBeInTheDocument();
    expect(dialog).toHaveTextContent("Plano Profissional");
    expect(window.location.href).toBe(before);
    await user.keyboard("{Escape}");
    await waitFor(() => expect(trigger).toHaveFocus());
  });

  it("keeps the href as the no-JS fallback and opens the signin tab on click", async () => {
    const user = userEvent.setup();
    const before = window.location.href;
    render(
      <AuthButton intent="signin" href="https://app.qore.com.br/signin" cta="header-signin">
        Entrar
      </AuthButton>
    );
    const link = screen.getByRole("link", { name: "Entrar" });
    expect(link).toHaveAttribute("href", "https://app.qore.com.br/signin");
    expect(link).toHaveAttribute("aria-haspopup", "dialog");
    await user.click(link);
    await screen.findByRole("dialog");
    expect(screen.getByRole("tab", { name: "Entrar", selected: true })).toBeInTheDocument();
    expect(window.location.href).toBe(before);
  });
});
