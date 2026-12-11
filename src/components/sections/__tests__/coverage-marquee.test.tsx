import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { coverageMunicipalities } from "@/config/coverage";
import { CoverageMarquee } from "../coverage-marquee";

const PUBLIC_DIRECTORY = join(process.cwd(), "public");
const ALLOWED_LICENSE = /^(Public domain|CC0|CC BY(-SA)? \d\.\d)$/;
const OWNER_ORDER = [
  "São Paulo",
  "Campinas",
  "Guarulhos",
  "São Bernardo do Campo",
  "Santo André",
  "Osasco",
  "Ribeirão Preto",
  "Sorocaba",
  "São José dos Campos",
  "Santos",
  "Jundiaí",
  "Piracicaba",
  "Bauru",
  "Mogi das Cruzes",
  "Barueri",
];

describe("CoverageMarquee", () => {
  it("opens with the promise and states the current coverage on a second line", () => {
    render(<CoverageMarquee />);
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      "Todas as cidades têm licitações esperando pela sua proposta"
    );
    expect(screen.getByText("Começando pelos 645 municípios de São Paulo")).toBeInTheDocument();
  });

  it("announces the 15 brasões once and hides the duplicate track", () => {
    const { container } = render(<CoverageMarquee />);
    const strip = screen.getByRole("region", { name: "Municípios de SP com editais no PNCP" });
    const [trackA, trackB] = [...strip.querySelectorAll("ul")];
    const announced = within(trackA as HTMLElement).getAllByRole("img");
    expect(announced.map((image) => image.getAttribute("alt"))).toEqual(
      OWNER_ORDER.map((name) => `Brasão de ${name}`)
    );
    announced.forEach((image) => {
      expect(image).toHaveAttribute("loading", "lazy");
      expect(image).toHaveAttribute("width");
      expect(image).toHaveAttribute("height");
    });
    expect(trackB).toHaveAttribute("aria-hidden", "true");
    expect(trackB).toHaveAttribute("inert");
    trackB?.querySelectorAll("img").forEach((image) => expect(image).toHaveAttribute("alt", ""));
    expect(container.textContent).not.toMatch(/client/i);
    expect(container.querySelector("details")).toHaveTextContent("Sorocaba");
  });

  it("loops behind an edge mask with no pause button, pausing on hover and focus in CSS", () => {
    render(<CoverageMarquee />);
    const strip = screen.getByRole("region", { name: "Municípios de SP com editais no PNCP" });
    expect(strip).toHaveClass("marquee");
    expect(strip.className).toContain(
      "[mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]"
    );
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getAllByText("São Bernardo")[0]).toBeInTheDocument();
  });
});

describe("coverage assets", () => {
  it("ships every brasão as a local file with an allowed license and a credits row", () => {
    const credits = readFileSync(join(PUBLIC_DIRECTORY, "brands/prefeituras/CREDITS.md"), "utf8");
    coverageMunicipalities.forEach((municipality) => {
      expect(existsSync(join(PUBLIC_DIRECTORY, municipality.src))).toBe(true);
      expect(municipality.license).toMatch(ALLOWED_LICENSE);
      expect(municipality.source).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File:/);
      expect(credits).toContain(`| ${municipality.slug} |`);
      if (municipality.license.startsWith("CC BY")) expect(municipality.attribution).not.toBeNull();
    });
  });

  it("keeps the strip within 120 KB", () => {
    const totalBytes = coverageMunicipalities.reduce(
      (total, municipality) => total + statSync(join(PUBLIC_DIRECTORY, municipality.src)).size,
      0
    );
    expect(totalBytes).toBeLessThanOrEqual(120 * 1024);
  });
});
