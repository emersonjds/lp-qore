import { existsSync } from "node:fs";
import { join } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { testimonials } from "@/config/testimonials";
import { formatTenure } from "@/lib/testimonials";
import { Testimonials } from "../testimonials";

describe("formatTenure", () => {
  it("says how long the buyer has been a customer", () => {
    expect(formatTenure(1)).toBe("Cliente da Qore há 1 mês");
    expect(formatTenure(8)).toBe("Cliente da Qore há 8 meses");
  });
});

describe("Testimonials", () => {
  it("shows six rated testimonials with a committed avatar and tenure", () => {
    const { container } = render(<Testimonials />);
    expect(container.querySelector("section#depoimentos")).toHaveAttribute(
      "aria-labelledby",
      "testimonials-title"
    );
    expect(
      screen.getByText("Menos tempo lendo edital. Mais tempo montando proposta.")
    ).toBeInTheDocument();
    const list = screen.getByRole("list", { name: "Depoimentos de clientes" });
    const cards = within(list).getAllByRole("listitem");
    expect(cards).toHaveLength(6);
    cards.forEach((card) => {
      expect(within(card).getByRole("img", { name: "Nota 5 de 5" })).toBeInTheDocument();
      expect(within(card).getByText(/^Cliente da Qore há \d+ meses$/)).toBeInTheDocument();
      const avatar = card.querySelector("img");
      const source = avatar?.getAttribute("src") ?? "";
      expect(source).toMatch(/^\/avatars\/[a-z]+\.svg$/);
      expect(existsSync(join(process.cwd(), "public", source))).toBe(true);
      expect(avatar).toHaveAttribute("alt", "");
      expect(avatar).toHaveAttribute("loading", "lazy");
    });
    expect(testimonials).toHaveLength(6);
  });

  it("signs each testimonial with its company's brand, one per sector", () => {
    render(<Testimonials />);
    const cards = within(
      screen.getByRole("list", { name: "Depoimentos de clientes" })
    ).getAllByRole("listitem");
    cards.forEach((card, index) => {
      const { company } = testimonials[index];
      const brand = within(card).getByRole("img", { name: `Marca ${company.name}` });
      expect(brand.tagName.toLowerCase()).toBe("svg");
      expect(within(card).getByText(company.name)).toBeInTheDocument();
    });
    expect(testimonials.map((testimonial) => testimonial.company.name)).toEqual([
      "Pautaviva Papelaria",
      "Tijolar Materiais de Construção",
      "Asfaltrilha Pavimentação",
      "Escudal Equipamentos Táticos",
      "Merendália Alimentação Escolar",
      "Movetra Locação de Máquinas",
    ]);
  });

  it("discloses the testimonials once, without carousel controls", () => {
    render(<Testimonials />);
    expect(screen.getAllByText("Depoimentos ilustrativos")).toHaveLength(1);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByText(/Exemplo/)).not.toBeInTheDocument();
  });

  it("lets the 375 row scroll by keyboard and lays out a grid on large screens", () => {
    render(<Testimonials />);
    const list = screen.getByRole("list", { name: "Depoimentos de clientes" });
    expect(list).toHaveAttribute("tabindex", "0");
    expect(list).toHaveClass("snap-x", "lg:grid-cols-3");
  });
});
