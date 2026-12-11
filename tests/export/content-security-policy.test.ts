import { readFileSync } from "node:fs";
import type { Server } from "node:http";
import { join } from "node:path";
import { chromium, type Browser, type Page } from "playwright";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { startStaticServer } from "./static-server";

const generatedHeaders = readFileSync(join(process.cwd(), "out", "_headers"), "utf8");
const contentSecurityPolicy = /Content-Security-Policy: (.*)/.exec(generatedHeaders)?.[1] ?? "";

let browser: Browser;
let server: Server;
let baseUrl: string;

beforeAll(async () => {
  const started = await startStaticServer(join(process.cwd(), "out"), {
    "Content-Security-Policy": contentSecurityPolicy,
  });
  server = started.server;
  baseUrl = started.url;
  browser = await chromium.launch();
});

afterAll(async () => {
  await browser.close();
  server.close();
});

const openWithViolationLog = async (
  path: string
): Promise<{ page: Page; violations: string[] }> => {
  const page = await browser.newPage({ viewport: { width: 375, height: 812 } });
  const violations: string[] = [];
  page.on("console", (message) => {
    if (message.text().includes("Content Security Policy")) violations.push(message.text());
  });
  await page.route("https://pncp.gov.br/**", (route) =>
    route.fulfill({
      json: route.request().url().includes("/api/search/")
        ? {
            total: 1,
            items: [
              {
                description: "Aquisição de material de limpeza",
                orgao_nome: "Prefeitura de Campinas",
                municipio_nome: "Campinas",
                modalidade_licitacao_nome: "Pregão - Eletrônico",
                valor_global: 48500,
                data_fim_vigencia: "2099-01-10T23:59:59",
                numero_controle_pncp: "45749819000194-1-000047/2026",
              },
            ],
          }
        : {
            objetoCompra: "Aquisição de material de limpeza",
            orgaoEntidade: { razaoSocial: "Prefeitura de Campinas" },
            unidadeOrgao: { municipioNome: "Campinas" },
            modalidadeNome: "Pregão - Eletrônico",
            valorTotalEstimado: 48500,
            dataEncerramentoProposta: "2099-01-10T23:59:59",
          },
    })
  );
  await page.route(`${baseUrl}/`, (route) =>
    route.request().method() === "POST"
      ? route.fulfill({ status: 200, body: "" })
      : route.fallback()
  );
  await page.goto(`${baseUrl}${path}`, { waitUntil: "networkidle" });
  return { page, violations };
};

describe("Content-Security-Policy from netlify.toml", () => {
  it("is declared", () => {
    expect(contentSecurityPolicy).toContain("default-src 'self'");
  });

  it.each([
    "/",
    "/contato/",
    "/edital/",
    "/privacidade/",
    "/carreiras/",
    "/carreiras/forward-deployed-engineer/",
    "/pagina-inexistente",
  ])("renders %s without violations", async (path) => {
    const { page, violations } = await openWithViolationLog(path);
    await page.mouse.wheel(0, 20_000);
    await page.waitForTimeout(500);
    expect(violations).toEqual([]);
    await page.close();
  });

  it("searches, opens a tender and posts the acesso form", async () => {
    const { page, violations } = await openWithViolationLog("/");
    const posts: string[] = [];
    page.on("request", (request) => {
      if (request.method() === "POST") posts.push(request.postData() ?? "");
    });
    await page.getByRole("searchbox").fill("limpeza");
    await page.getByRole("button", { name: "Buscar editais" }).click();
    await page.getByRole("link", { name: /Aquisição de material de limpeza/ }).click();
    await page.waitForURL(/\/edital\/\?id=/);
    await page
      .getByRole("heading", { level: 1, name: "Aquisição de material de limpeza" })
      .waitFor();
    await page.getByRole("button", { name: "Acompanhar este edital" }).last().click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Nome", { exact: true }).fill("Maria Lima");
    await dialog.getByLabel("E-mail", { exact: true }).fill("maria@empresa.com.br");
    await dialog.getByLabel("Senha", { exact: true }).fill("Licita#2026x");
    await dialog.getByLabel("Repetir senha", { exact: true }).fill("Licita#2026x");
    await dialog.getByRole("button", { name: "Criar conta grátis" }).click();
    await dialog.getByRole("heading", { name: "Conta criada" }).waitFor();
    const body = new URLSearchParams(posts[0]);
    expect(body.get("form-name")).toBe("acesso");
    expect(body.get("email")).toBe("maria@empresa.com.br");
    expect(body.get("origem")).toBe("edital");
    expect(body.get("bot-field")).toBe("");
    expect(posts[0]).not.toContain("Licita");
    expect(violations).toEqual([]);
    await page.close();
  });

  it("keeps the contact form submitting", async () => {
    const { page, violations } = await openWithViolationLog("/contato/");
    await page.fill("#contact-name", "João Silva");
    await page.fill("#contact-email", "joao@empresa.com.br");
    await page.fill("#contact-phone", "11987654321");
    await page.selectOption("#contact-role", { index: 1 });
    await page.selectOption("#contact-company-size", { index: 1 });
    await page.selectOption("#contact-monthly-tenders", { index: 1 });
    await page.check("#contact-consent");
    await page.locator('form[name="contato"] button[type="submit"]').click();
    await page.waitForFunction(() =>
      document.body.innerText.includes("Recebemos seu contato, João Silva")
    );
    expect(violations).toEqual([]);
    await page.close();
  });

  it("filters the careers board from the URL and posts the candidatura form", async () => {
    const board = await openWithViolationLog("/carreiras/?area=engenharia");
    await board.page.getByRole("button", { name: "Engenharia", pressed: true }).waitFor();
    expect(board.violations).toEqual([]);
    await board.page.close();

    const { page, violations } = await openWithViolationLog(
      "/carreiras/forward-deployed-engineer/"
    );
    const posts: string[] = [];
    page.on("request", (request) => {
      if (request.method() === "POST") posts.push(request.postData() ?? "");
    });
    await page.fill("#application-name", "Ana Souza");
    await page.fill("#application-email", "ana@exemplo.com.br");
    await page.fill("#application-linkedin", "linkedin.com/in/ana-souza");
    await page.locator('form[name="candidatura"] button[type="submit"]').click();
    await page.waitForFunction(() => document.body.innerText.includes("Recebemos sua candidatura"));
    const body = new URLSearchParams(posts[0]);
    expect(body.get("form-name")).toBe("candidatura");
    expect(body.get("vaga")).toBe("forward-deployed-engineer");
    expect(violations).toEqual([]);
    await page.close();
  });
});
