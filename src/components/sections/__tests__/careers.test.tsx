import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { careersContent, jobOpenings } from "@/config/careers";
import { ApplicationForm } from "../application-form";
import { CareersOverview } from "../careers";
import { JobBoard } from "../job-board";
import { JobDetail } from "../job-detail";

const designer = jobOpenings.find((opening) => opening.slug === "product-designer-senior");
if (!designer) throw new Error("expected the product designer opening");

afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/carreiras/");
});

describe("CareersOverview", () => {
  it("presents the mission, culture, benefits, hiring steps and every opening", () => {
    render(<CareersOverview />);
    expect(
      screen.getByRole("heading", { level: 1, name: "Construa a Qore com a gente" })
    ).toBeInTheDocument();
    const steps = within(screen.getByRole("list", { name: careersContent.process.title }))
      .getAllByRole("listitem")
      .map((step) => within(step).getByRole("heading").textContent);
    expect(steps).toEqual([
      "Inscrição",
      "Conversa com o time",
      "Desafio prático",
      "Conversa final",
      "Proposta",
    ]);
    expect(
      within(screen.getByRole("list", { name: careersContent.benefits.title })).getAllByRole(
        "listitem"
      ).length
    ).toBeGreaterThan(3);
    expect(
      within(screen.getByRole("list", { name: careersContent.board.listLabel })).getAllByRole(
        "listitem"
      )
    ).toHaveLength(10);
  });
});

describe("JobBoard", () => {
  it("lists every opening with its facts and a link to the detail page", () => {
    render(<JobBoard />);
    const list = screen.getByRole("list", { name: careersContent.board.listLabel });
    const cards = within(list).getAllByRole("listitem");
    expect(cards).toHaveLength(10);
    const designerCard = cards.find((card) => card.textContent?.includes(designer.title));
    if (!designerCard) throw new Error("expected the designer card");
    expect(within(designerCard).getByRole("link")).toHaveAttribute(
      "href",
      "/carreiras/product-designer-senior/"
    );
    expect(designerCard).toHaveTextContent(designer.contract);
    expect(designerCard).toHaveTextContent(designer.summary);
  });

  it("filters by area and model and mirrors the choice in the URL", () => {
    render(<JobBoard />);
    const areaGroup = screen.getByRole("group", { name: careersContent.board.areaLabel });
    fireEvent.click(within(areaGroup).getByRole("button", { name: "Engenharia" }));
    expect(within(areaGroup).getByRole("button", { name: "Engenharia" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(window.location.search).toBe("?area=engenharia");
    const list = screen.getByRole("list", { name: careersContent.board.listLabel });
    const engineeringCount = jobOpenings.filter((opening) => opening.area === "engenharia").length;
    expect(within(list).getAllByRole("listitem")).toHaveLength(engineeringCount);
    expect(screen.getByText(`${engineeringCount} vagas`)).toBeInTheDocument();

    const modelGroup = screen.getByRole("group", { name: careersContent.board.modelLabel });
    fireEvent.click(within(areaGroup).getByRole("button", { name: "Clientes" }));
    fireEvent.click(within(modelGroup).getByRole("button", { name: "Remoto" }));
    expect(window.location.search).toBe("?area=clientes&modelo=remoto");
    expect(screen.getByText(careersContent.board.empty)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: careersContent.board.clear }));
    expect(window.location.search).toBe("");
    expect(within(list).getAllByRole("listitem")).toHaveLength(10);
  });

  it("starts from the filter in the URL", async () => {
    window.history.replaceState(null, "", "/carreiras/?area=dados-ia");
    render(<JobBoard />);
    const dataCount = jobOpenings.filter((opening) => opening.area === "dados-ia").length;
    await waitFor(() =>
      expect(
        within(screen.getByRole("list", { name: careersContent.board.listLabel })).getAllByRole(
          "listitem"
        )
      ).toHaveLength(dataCount)
    );
  });
});

describe("JobDetail", () => {
  it("shows the role, its lists, the offer, the process and the application form", () => {
    render(<JobDetail opening={designer} />);
    expect(screen.getByRole("heading", { level: 1, name: designer.title })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: careersContent.detail.apply })).toHaveAttribute(
      "href",
      "#candidatura"
    );
    expect(screen.getByRole("link", { name: careersContent.detail.back })).toHaveAttribute(
      "href",
      "/carreiras/"
    );
    [
      careersContent.detail.aboutTitle,
      careersContent.detail.responsibilitiesTitle,
      careersContent.detail.requirementsTitle,
      careersContent.detail.niceToHaveTitle,
      careersContent.detail.offerTitle,
      careersContent.detail.processTitle,
    ].forEach((title) =>
      expect(screen.getByRole("heading", { level: 2, name: title })).toBeInTheDocument()
    );
    designer.requirements.forEach((requirement) =>
      expect(screen.getByText(requirement)).toBeInTheDocument()
    );
    expect(document.querySelector('form[name="candidatura"]')).not.toBeNull();
  });
});

describe("ApplicationForm", () => {
  const fill = (label: RegExp, value: string) =>
    fireEvent.change(screen.getByLabelText(label), { target: { value } });

  it("ships the Netlify form with the hidden opening", () => {
    const { container } = render(<ApplicationForm vaga={designer.slug} />);
    const form = container.querySelector("form");
    expect(form).toHaveAttribute("name", "candidatura");
    expect(form).toHaveAttribute("data-netlify", "true");
    expect(container.querySelector('input[name="vaga"]')).toHaveValue(designer.slug);
    expect(container.querySelector('input[name="form-name"]')).toHaveValue("candidatura");
  });

  it("points to the first invalid field before posting", () => {
    const fetcher = vi.fn();
    vi.stubGlobal("fetch", fetcher);
    render(<ApplicationForm vaga={designer.slug} />);
    fireEvent.click(screen.getByRole("button", { name: careersContent.form.submit }));
    expect(screen.getByText("Informe seu nome.")).toBeInTheDocument();
    expect(screen.getByLabelText(/Nome completo/)).toHaveFocus();
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("posts the application and shows the fixed success message", async () => {
    const fetcher = vi.fn<typeof fetch>(async () => new Response("", { status: 200 }));
    vi.stubGlobal("fetch", fetcher);
    render(<ApplicationForm vaga={designer.slug} />);
    fill(/Nome completo/, "Ana Souza");
    fill(/E-mail/, "ana@exemplo.com.br");
    fill(/LinkedIn/, "linkedin.com/in/ana-souza");
    fill(/Telefone/, "11987654321");
    fireEvent.click(screen.getByRole("button", { name: careersContent.form.submit }));
    await screen.findByText(careersContent.form.success);
    const body = new URLSearchParams(String(fetcher.mock.calls[0]?.[1]?.body));
    expect(body.get("vaga")).toBe(designer.slug);
    expect(body.get("phone")).toBe("(11) 98765-4321");
  });

  it("keeps the answers and shows the fixed error when the post fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("offline");
      })
    );
    render(<ApplicationForm vaga={designer.slug} />);
    fill(/Nome completo/, "Ana Souza");
    fill(/E-mail/, "ana@exemplo.com.br");
    fill(/LinkedIn/, "linkedin.com/in/ana-souza");
    fill(/Mensagem/, "Gosto de licitações.");
    fireEvent.click(screen.getByRole("button", { name: careersContent.form.submit }));
    await screen.findByText(careersContent.form.error);
    expect(screen.getByLabelText(/Nome completo/)).toHaveValue("Ana Souza");
  });
});
