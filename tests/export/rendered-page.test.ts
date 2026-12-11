import type { Server } from "node:http";
import { join } from "node:path";
import { chromium, type Browser, type Page } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startStaticServer } from "./static-server";

let browser: Browser;
let server: Server;
let baseUrl: string;

beforeAll(async () => {
  const started = await startStaticServer(join(process.cwd(), "out"));
  server = started.server;
  baseUrl = started.url;
  browser = await chromium.launch();
});

afterAll(async () => {
  await browser.close();
  server.close();
});

describe("rendered landing page", () => {
  it("has no horizontal scroll at 375px", async () => {
    const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
    await page.goto(baseUrl);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    expect(overflow).toBe(0);
    await page.close();
  });

  it("keeps every control at least 44px tall with 16px form text", async () => {
    const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
    await page.goto(baseUrl);
    const problems = await page.evaluate(() => {
      const selector =
        "button, summary, select, textarea, input:not([type=hidden]):not([type=checkbox]), nav a, [role=tab]";
      return [...document.querySelectorAll<HTMLElement>(selector)]
        .filter((element) => element.offsetParent !== null)
        .flatMap((element) => {
          const issues: string[] = [];
          if (element.getBoundingClientRect().height < 44)
            issues.push(`${element.outerHTML.slice(0, 80)} is short`);
          const isFormControl = ["INPUT", "SELECT", "TEXTAREA"].includes(element.tagName);
          if (isFormControl && parseFloat(getComputedStyle(element).fontSize) < 16) {
            issues.push(`${element.outerHTML.slice(0, 80)} font < 16px`);
          }
          return issues;
        });
    });
    expect(problems).toEqual([]);
    await page.close();
  });

  it("shows all content without JavaScript", async () => {
    const context = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 1280, height: 900 },
    });
    const page = await context.newPage();
    await page.goto(baseUrl);
    await expect(page.getByRole("heading", { level: 1 }).isVisible()).resolves.toBe(true);
    await expect(page.getByRole("searchbox").isVisible()).resolves.toBe(true);
    await expect(page.getByRole("button", { name: "Buscar editais" }).isVisible()).resolves.toBe(
      true
    );
    await expect(page.locator("#faq details").count()).resolves.toBe(15);
    await context.close();
  });

  it("hydrates the islands after the first paint", async () => {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await page.goto(baseUrl, { waitUntil: "networkidle" });
    await page.getByRole("searchbox").fill("ab");
    await page.getByRole("button", { name: "Buscar editais" }).click();
    await page.getByText("Digite pelo menos 3 letras.").waitFor({ timeout: 10_000 });
    expect(errors).toEqual([]);
    await page.close();
  });

  it.each([
    [375, 812],
    [1440, 900],
  ])("keeps the version selector off the hero text at %ipx", async (width, height) => {
    const page = await browser.newPage({ viewport: { width, height } });
    await page.goto(baseUrl);
    const selector = await page.getByRole("group", { name: "Versão da busca" }).boundingBox();
    const heroTexts = await Promise.all([
      page.getByText("Licitações públicas · dados oficiais do PNCP", { exact: true }).boundingBox(),
      page.locator("#hero-title").boundingBox(),
    ]);
    expect(selector).not.toBeNull();
    heroTexts.forEach((text) => {
      expect(text).not.toBeNull();
      if (!selector || !text) return;
      const overlaps =
        selector.x < text.x + text.width &&
        text.x < selector.x + selector.width &&
        selector.y < text.y + text.height &&
        text.y < selector.y + selector.height;
      expect(overlaps).toBe(false);
    });
    await page.close();
  });

  it.each(["a", "b"])("squares the hero search corners in version %s", async (variant) => {
    const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
    await page.goto(`${baseUrl}?versao=${variant}`);
    await page.locator(`[data-search-variant="${variant}"]`).waitFor();
    const radii = await page.evaluate(() => {
      const panel = document.querySelector(".hero-search");
      const parts = [
        panel,
        panel?.querySelector("input"),
        panel?.querySelector('button[type="submit"]'),
        ...(panel?.querySelectorAll("button:not([type='submit'])") ?? []),
      ];
      return parts.map((part) => (part ? getComputedStyle(part).borderRadius : "missing"));
    });
    expect(radii.length).toBeGreaterThan(3);
    radii.forEach((radius) => expect(radius).toBe("0px"));
    await page.close();
  });

  it("opens the auth dialog on demand and keeps the typed search", async () => {
    const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
    await page.goto(baseUrl, { waitUntil: "networkidle" });
    await page.getByRole("searchbox").fill("ab");
    await page.getByRole("button", { name: "Buscar editais" }).click();
    await page.getByText("Digite pelo menos 3 letras.").waitFor({ timeout: 10_000 });
    await page.getByRole("button", { name: "Testar 7 dias grátis" }).first().click();
    const dialog = page.getByRole("dialog");
    await dialog
      .getByRole("tab", { name: "Criar conta", selected: true })
      .waitFor({ state: "visible", timeout: 10_000 });
    await page.keyboard.press("Escape");
    await expect(page.getByRole("searchbox").inputValue()).resolves.toBe("ab");
    await page.close();
  });

  it("renders the not-found state of the tender preview without an id", async () => {
    const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
    await page.goto(`${baseUrl}/edital/`);
    await page
      .getByRole("heading", { level: 1, name: "Não encontramos este edital." })
      .waitFor({ timeout: 10_000 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    expect(overflow).toBe(0);
    await page.close();
  });

  it("opens and closes an FAQ answer natively", async () => {
    const page = await browser.newPage();
    await page.goto(baseUrl);
    await expect(page.locator("#faq details").first().getAttribute("open")).resolves.toBe("");
    const question = page.locator("#faq summary").nth(1);
    await question.click();
    await expect(page.locator("#faq details").nth(1).getAttribute("open")).resolves.toBe("");
    await question.click();
    await expect(page.locator("#faq details").nth(1).getAttribute("open")).resolves.toBeNull();
    await page.close();
  });

  it("serves the exported 404 for unknown paths", async () => {
    const page = await browser.newPage();
    const response = await page.goto(`${baseUrl}/nao-existe`);
    expect(response?.status()).toBe(404);
    await page.close();
  });
  it("fits the search placeholder inside the field at 375px", async () => {
    const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
    await page.goto(baseUrl);
    const room = await page.getByRole("searchbox").evaluate((field: HTMLInputElement) => {
      const style = getComputedStyle(field);
      const context = document.createElement("canvas").getContext("2d")!;
      context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      const usable =
        field.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      return usable - context.measureText(field.placeholder).width;
    });
    expect(room).toBeGreaterThan(0);
    await page.close();
  });

  describe("CNPJ preview", () => {
    const longName = "COMERCIO DE UNIFORMES ESCOLARES E PROFISSIONAIS DO INTERIOR LTDA";
    const company = {
      cnpj: "11222333000181",
      razao_social: longName,
      nome_fantasia: "",
      descricao_situacao_cadastral: "ATIVA",
      porte: "EMPRESA DE PEQUENO PORTE",
      municipio: "SAO JOSE DO RIO PRETO",
      uf: "SP",
      cnae_fiscal_descricao:
        "Confecção, sob medida, de roupas profissionais, uniformes escolares e peças do vestuário em geral",
      cnaes_secundarios: [],
      qsa: [{ nome_socio: "SOCIO" }],
    };
    const tenders = {
      total: 12,
      items: Array.from({ length: 10 }, (_, index) => ({
        description: `Aquisição de uniformes escolares para a rede municipal, lote ${index + 1}`,
        orgao_nome: "Prefeitura Municipal",
        municipio_nome: "Campinas",
        modalidade_licitacao_nome: "Pregão - Eletrônico",
        valor_global: 480000,
        data_fim_vigencia: "2099-01-01T23:59:59",
        numero_controle_pncp: `45749819000194-1-${String(index + 1).padStart(6, "0")}/2026`,
      })),
    };

    const mockApis = async (page: Page) => {
      await page.route("https://brasilapi.com.br/**", (route) => route.fulfill({ json: company }));
      await page.route("https://pncp.gov.br/**", (route) => route.fulfill({ json: tenders }));
    };

    it.each([375, 1024, 1280, 1440])(
      "lays out the preview without clipping at %ipx",
      async (width) => {
        const page = await browser.newPage({ viewport: { width, height: 900 } });
        await mockApis(page);
        await page.goto(baseUrl, { waitUntil: "networkidle" });
        await page.getByRole("searchbox").fill("11.222.333/0001-81");
        await page.getByRole("searchbox").press("Enter");
        await page
          .getByText("Pelo menos 7 outros editais abertos em SP")
          .waitFor({ timeout: 10_000 });
        const problems = await page.evaluate(() => {
          const issues: string[] = [];
          if (document.documentElement.scrollWidth > window.innerWidth) issues.push("page scrolls");
          const region = document.getElementById("resultados")!;
          region.querySelectorAll<HTMLElement>("*").forEach((element) => {
            const style = getComputedStyle(element);
            const isScreenReaderOnly = element.classList.contains("sr-only");
            if (
              !isScreenReaderOnly &&
              element.scrollWidth > element.clientWidth + 1 &&
              style.overflowX !== "visible"
            )
              issues.push(`${element.tagName}.${element.className} clips`);
            if (element.getBoundingClientRect().right > window.innerWidth + 1)
              issues.push(`${element.tagName} overflows`);
          });
          region.querySelectorAll<HTMLElement>("button, a").forEach((element) => {
            if (element.getBoundingClientRect().height < 44)
              issues.push(`${element.textContent} is short`);
          });
          return issues;
        });
        expect(problems).toEqual([]);
        await page.close();
      }
    );

    it("carries the CNPJ through the gate", async () => {
      const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
      await mockApis(page);
      let posted = "";
      await page.route(`${baseUrl}/`, (route) => {
        if (route.request().method() !== "POST") return route.continue();
        posted = route.request().postData() ?? "";
        return route.fulfill({ status: 200, body: "" });
      });
      await page.goto(`${baseUrl}/?cnpj=11222333000181`);
      const isStateA = Boolean(process.env.NEXT_PUBLIC_APP_URL?.trim());
      await page.getByRole("button", { name: "Quero acesso e a lista" }).click({ timeout: 10_000 });
      const dialog = page.getByRole("dialog", {
        name: "Veja a lista completa com a aderência de cada edital.",
      });
      await dialog.getByText(longName).waitFor({ timeout: 10_000 });
      expect(await dialog.getByLabel("CNPJ", { exact: true }).inputValue()).toBe(
        "11.222.333/0001-81"
      );
      if (!isStateA) {
        await dialog.getByLabel("Nome", { exact: true }).fill("Ana Souza");
        await dialog.getByLabel("E-mail", { exact: true }).fill("ana@empresa.com.br");
        await dialog.getByLabel("Senha", { exact: true }).fill("Licita#2026x");
        await dialog.getByLabel("Repetir senha", { exact: true }).fill("Licita#2026x");
        await dialog.getByRole("button", { name: "Criar conta grátis" }).click();
        await page.getByRole("heading", { name: "Conta criada" }).waitFor({ timeout: 10_000 });
        expect(new URLSearchParams(posted).get("cnpj")).toBe("11222333000181");
        expect(posted).not.toContain("Licita");
      }
      await page.close();
    });
  });
});
