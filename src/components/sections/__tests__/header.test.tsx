import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { Header } from "../header";

describe("Header", () => {
  it("links to every section anchor and to the contact form", () => {
    render(<Header />);
    const navigation = screen.getByRole("navigation", { name: "Principal" });
    expect(within(navigation).getByRole("link", { name: "Como funciona" })).toHaveAttribute(
      "href",
      "/#como-funciona"
    );
    expect(
      within(navigation)
        .getAllByRole("link")
        .map((link) => [link.textContent, link.getAttribute("href")])
    ).toEqual([
      ["Radar grátis", "/#radar"],
      ["Como funciona", "/#como-funciona"],
      ["Plataforma", "/#plataforma"],
      ["Para quem é", "/#para-quem-e"],
      ["FAQ", "/#faq"],
    ]);
    expect(screen.getByRole("link", { name: "Fale com um especialista" })).toHaveAttribute(
      "href",
      "/#contato"
    );
    expect(screen.getByRole("link", { name: "Fale com um especialista" })).toHaveAttribute(
      "data-cta",
      "header"
    );
  });

  it("switches between the desktop nav with CTA and the mobile menu at the same breakpoint", () => {
    render(<Header />);
    expect(screen.getByRole("navigation", { name: "Principal" })).toHaveClass("hidden", "lg:block");
    expect(screen.getByRole("link", { name: "Fale com um especialista" })).toHaveClass(
      "hidden",
      "lg:inline-flex"
    );
    expect(screen.getByRole("link", { name: "Fale com um especialista" })).not.toHaveClass(
      "md:inline-flex"
    );
    expect(screen.getByRole("button", { name: "Abrir menu" })).toHaveClass("lg:hidden");
  });

  it("opens the mobile menu and closes it after choosing a link", async () => {
    const user = userEvent.setup();
    render(<Header />);
    await user.click(screen.getByRole("button", { name: "Abrir menu" }));
    const dialog = await screen.findByRole("dialog");
    await user.click(within(dialog).getByRole("link", { name: "Como funciona" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("returns focus to the menu button when the menu closes", async () => {
    const user = userEvent.setup();
    render(<Header />);
    const trigger = screen.getByRole("button", { name: "Abrir menu" });
    await user.click(trigger);
    await screen.findByRole("dialog");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("labels the menu close button in Portuguese", async () => {
    const user = userEvent.setup();
    render(<Header />);
    await user.click(screen.getByRole("button", { name: "Abrir menu" }));
    expect(await screen.findByRole("button", { name: "Fechar" })).toHaveClass("size-11");
  });
});

describe("Header specialist call to action", () => {
  it("invites to talk to a specialist from the mobile menu too", async () => {
    const user = userEvent.setup();
    render(<Header />);
    await user.click(screen.getByRole("button", { name: "Abrir menu" }));
    const link = within(await screen.findByRole("dialog")).getByRole("link", {
      name: "Fale com um especialista",
    });
    expect(link).toHaveAttribute("href", "/#contato");
    expect(link).toHaveAttribute("data-cta", "mobile-menu");
  });
});
