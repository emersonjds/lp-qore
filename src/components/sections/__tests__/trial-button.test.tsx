import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { TrialButton } from "../trial-button";

afterEach(() => window.sessionStorage.clear());

describe("TrialButton", () => {
  it("opens the trial dialog on the name field without navigating", async () => {
    const user = userEvent.setup();
    const before = window.location.href;
    render(<TrialButton source="hero">Fale com nosso time</TrialButton>);
    const trigger = screen.getByRole("button", { name: "Fale com nosso time" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await user.click(trigger);
    const dialog = await screen.findByRole("dialog", { name: "Teste a Qore por 7 dias" });
    expect(dialog).toHaveTextContent("Nosso time libera o acesso em horário comercial");
    await waitFor(() => expect(screen.getByLabelText(/^Nome/)).toHaveFocus());
    expect(window.location.href).toBe(before);
  });

  it("closes on Escape, returns focus and restores the draft on reopen", async () => {
    const user = userEvent.setup();
    render(
      <TrialButton source="plan" plan="consultoria">
        Fale com nosso time
      </TrialButton>
    );
    const trigger = screen.getByRole("button", { name: "Fale com nosso time" });
    await user.click(trigger);
    await user.type(await screen.findByLabelText(/^Nome/), "Maria");
    expect(document.querySelector('input[name="plan"]')).toHaveValue("consultoria");
    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(trigger).toHaveFocus());
    await user.click(trigger);
    expect(await screen.findByLabelText(/^Nome/)).toHaveValue("Maria");
  });
});
