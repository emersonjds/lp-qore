import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { testimonials } from "@/config/testimonials";
import { formatTenure, getInitials } from "@/lib/testimonials";
import { IntersectionObserverMock, installMatchMediaMock } from "@/test-utils/browser-mocks";
import { Testimonials } from "../testimonials";

const slides = () => screen.getAllByRole("group", { name: /de 6$/ });

afterEach(() => vi.useRealTimers());

describe("testimonial helpers", () => {
  it("builds two-letter initials from first and last name", () => {
    expect(getInitials("Mariana Teixeira Ramos")).toBe("MR");
    expect(getInitials("Paulo")).toBe("P");
  });

  it("writes the tenure in singular and plural", () => {
    expect(formatTenure(1)).toBe("Cliente da Qore há 1 mês");
    expect(formatTenure(8)).toBe("Cliente da Qore há 8 meses");
  });
});

describe("Testimonials", () => {
  it("is an example block with six fictional supplier quotes", () => {
    expect(testimonials.placeholder).toBe(true);
    expect(testimonials.items).toHaveLength(6);
    testimonials.items.forEach((item) => expect(item.rating).toBe(5));
  });

  it("names the section and each card's rating, quote and tenure", () => {
    const { container } = render(<Testimonials items={testimonials.items} />);
    expect(container.querySelector("section#depoimentos")).toHaveAttribute(
      "aria-labelledby",
      "testimonials-title"
    );
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      "Quem vende ao governo com a Qore"
    );
    expect(screen.getAllByRole("img", { name: "Nota 5 de 5" })).toHaveLength(6);
    const first = slides()[0];
    expect(first).toHaveAttribute("aria-roledescription", "slide");
    expect(
      within(first)
        .getByText(/Eu abria o PNCP/)
        .closest("blockquote")
    ).not.toBeNull();
    expect(within(first).getByText("Cliente da Qore há 8 meses")).toBeInTheDocument();
    expect(within(first).getByText("MR")).toHaveAttribute("aria-hidden", "true");
    expect(screen.getAllByText("Exemplo: depoimento fictício")).toHaveLength(6);
  });

  it("disables the previous arrow at the start and the next one at the end", () => {
    render(<Testimonials items={testimonials.items} />);
    const previous = screen.getByRole("button", { name: "Depoimento anterior" });
    const next = screen.getByRole("button", { name: "Próximo depoimento" });
    expect(previous).toBeDisabled();
    expect(next).toBeEnabled();
    act(() => {
      IntersectionObserverMock.trigger(slides()[0], false);
      IntersectionObserverMock.trigger(slides()[5], true);
    });
    expect(previous).toBeEnabled();
    expect(next).toBeDisabled();
  });

  it("offers one 44px dot per group with the current one marked", () => {
    installMatchMediaMock(["(min-width: 1024px)"]);
    render(<Testimonials items={testimonials.items} />);
    const dots = screen.getAllByRole("button", { name: /Ir para o grupo/ });
    expect(dots.map((dot) => dot.getAttribute("aria-label"))).toEqual([
      "Ir para o grupo 1 de 3",
      "Ir para o grupo 2 de 3",
      "Ir para o grupo 3 de 3",
    ]);
    dots.forEach((dot) => expect(dot).toHaveClass("size-11"));
    expect(dots[0]).toHaveAttribute("aria-current", "true");
    expect(dots[1]).not.toHaveAttribute("aria-current");
  });

  it("scrolls by slide with the keyboard and by group with arrows and dots, never on its own", async () => {
    const user = userEvent.setup();
    const setInterval = vi.spyOn(window, "setInterval");
    const scrollTo = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "scrollTo", {
      configurable: true,
      value: scrollTo,
    });
    render(<Testimonials items={testimonials.items} />);
    const track = screen.getByRole("region", { name: "Depoimentos de clientes" });
    track.focus();
    await user.keyboard("{ArrowRight}");
    await user.keyboard("{End}");
    await user.keyboard("{Home}");
    await user.keyboard("{ArrowLeft}");
    await user.click(screen.getByRole("button", { name: "Próximo depoimento" }));
    await user.click(screen.getByRole("button", { name: "Ir para o grupo 3 de 6" }));
    expect(scrollTo).toHaveBeenCalledTimes(6);
    expect(scrollTo).toHaveBeenLastCalledWith(expect.objectContaining({ behavior: "smooth" }));
    expect(setInterval).not.toHaveBeenCalled();
  });

  it("jumps without smooth scrolling under reduced motion", async () => {
    installMatchMediaMock(["(prefers-reduced-motion: reduce)"]);
    const scrollTo = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "scrollTo", {
      configurable: true,
      value: scrollTo,
    });
    render(<Testimonials items={testimonials.items} />);
    await userEvent.setup().click(screen.getByRole("button", { name: "Próximo depoimento" }));
    expect(scrollTo).toHaveBeenCalledWith(expect.objectContaining({ behavior: "auto" }));
  });

  it("drops the controls for a single quote", () => {
    render(<Testimonials items={testimonials.items.slice(0, 1)} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
