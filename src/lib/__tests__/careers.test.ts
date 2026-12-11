import { describe, expect, it, vi } from "vitest";
import { jobOpenings } from "@/config/careers";
import {
  APPLICATION_FORM_FIELDS,
  APPLICATION_FORM_NAME,
  buildJobPosting,
  encodeApplication,
  filterOpenings,
  findOpening,
  readJobFilters,
  submitApplication,
  validateApplication,
  writeJobFilters,
  type ApplicationValues,
} from "../careers";

const validApplication: ApplicationValues = {
  name: "Ana Souza",
  email: "ana@exemplo.com.br",
  linkedin: "https://www.linkedin.com/in/ana-souza",
  phone: "",
  vaga: "product-designer-senior",
  message: "",
};

describe("job openings", () => {
  it("publishes ten openings with unique slugs and full detail", () => {
    expect(jobOpenings).toHaveLength(10);
    expect(new Set(jobOpenings.map((opening) => opening.slug)).size).toBe(10);
    jobOpenings.forEach((opening) => {
      expect(opening.slug).toMatch(/^[a-z0-9-]+$/);
      expect(opening.responsibilities.length).toBeGreaterThan(2);
      expect(opening.requirements.length).toBeGreaterThan(2);
      expect(opening.niceToHave.length).toBeGreaterThan(1);
    });
  });

  it("finds an opening by slug", () => {
    expect(findOpening("forward-deployed-engineer")?.title).toBe("Forward Deployed Engineer (FDE)");
    expect(findOpening("nao-existe")).toBeUndefined();
  });
});

describe("job filters", () => {
  it("reads area and model from the query and ignores unknown values", () => {
    expect(readJobFilters("?area=engenharia&modelo=remoto")).toEqual({
      area: "engenharia",
      model: "remoto",
    });
    expect(readJobFilters("?area=marketing&modelo=lua")).toEqual({ area: "todas", model: "todos" });
    expect(readJobFilters("")).toEqual({ area: "todas", model: "todos" });
  });

  it("writes only the active filters back to the query", () => {
    expect(writeJobFilters({ area: "dados-ia", model: "todos" })).toBe("?area=dados-ia");
    expect(writeJobFilters({ area: "todas", model: "hibrido-sp" })).toBe("?modelo=hibrido-sp");
    expect(writeJobFilters({ area: "todas", model: "todos" })).toBe("");
  });

  it("keeps the openings that match every active filter", () => {
    expect(filterOpenings(jobOpenings, { area: "todas", model: "todos" })).toHaveLength(10);
    const engineering = filterOpenings(jobOpenings, { area: "engenharia", model: "todos" });
    expect(engineering.length).toBeGreaterThan(0);
    engineering.forEach((opening) => expect(opening.area).toBe("engenharia"));
    const hybridLegal = filterOpenings(jobOpenings, {
      area: "licitacoes-juridico",
      model: "hibrido-sp",
    });
    hybridLegal.forEach((opening) => {
      expect(opening.area).toBe("licitacoes-juridico");
      expect(opening.model).toBe("hibrido-sp");
    });
  });
});

describe("buildJobPosting", () => {
  it("describes a remote opening as telecommute in Brazil, without salary", () => {
    const remote = jobOpenings.find((opening) => opening.model === "remoto");
    if (!remote) throw new Error("expected a remote opening");
    const posting = buildJobPosting(remote, "https://qore.com.br");
    expect(posting).toMatchObject({
      "@context": "https://schema.org",
      "@type": "JobPosting",
      title: remote.title,
      datePosted: "2026-12-11",
      validThrough: "2027-03-31",
      jobLocationType: "TELECOMMUTE",
      applicantLocationRequirements: { "@type": "Country", name: "Brasil" },
      hiringOrganization: { "@type": "Organization", name: "Qore", sameAs: "https://qore.com.br/" },
      url: `https://qore.com.br/carreiras/${remote.slug}/`,
    });
    expect(posting).not.toHaveProperty("baseSalary");
    expect(posting).not.toHaveProperty("jobLocation");
    expect(posting.description).toContain(remote.about);
  });

  it("places a hybrid opening in São Paulo and maps PJ to contractor", () => {
    const hybrid = jobOpenings.find((opening) => opening.model === "hibrido-sp");
    if (!hybrid) throw new Error("expected a hybrid opening");
    const posting = buildJobPosting({ ...hybrid, contract: "PJ" }, "https://qore.com.br");
    expect(posting).not.toHaveProperty("jobLocationType");
    expect(posting.jobLocation).toEqual({
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: "São Paulo",
        addressRegion: "SP",
        addressCountry: "BR",
      },
    });
    expect(posting.employmentType).toBe("CONTRACTOR");
    expect(buildJobPosting({ ...hybrid, contract: "CLT" }, "https://qore.com.br")).toMatchObject({
      employmentType: "FULL_TIME",
    });
  });
});

describe("application form", () => {
  it("accepts a complete application with optional fields left blank", () => {
    expect(validateApplication(validApplication)).toEqual({});
  });

  it("asks for name, a valid email, a LinkedIn profile and a valid phone when given", () => {
    expect(
      validateApplication({
        ...validApplication,
        name: " ",
        email: "ana@",
        linkedin: "https://github.com/ana",
        phone: "1234",
      })
    ).toEqual({
      name: "Informe seu nome.",
      email: "Informe um e-mail válido, como nome@empresa.com.br.",
      linkedin: "Informe o link do seu perfil no LinkedIn, como linkedin.com/in/seu-nome.",
      phone: "Informe um telefone com DDD, como (11) 98765-4321.",
    });
    expect(validateApplication({ ...validApplication, email: "", linkedin: "" })).toEqual({
      email: "Informe seu e-mail.",
      linkedin: "Informe o link do seu perfil no LinkedIn, como linkedin.com/in/seu-nome.",
    });
    expect(
      validateApplication({ ...validApplication, linkedin: "linkedin.com/in/ana-souza" })
    ).toEqual({});
  });

  it("encodes the Netlify submission with every detected field", () => {
    const body = new URLSearchParams(
      encodeApplication({ ...validApplication, message: "=1+1", phone: "(11) 98765-4321" })
    );
    expect(body.get("form-name")).toBe(APPLICATION_FORM_NAME);
    expect(APPLICATION_FORM_NAME).toBe("candidatura");
    expect([...body.keys()].filter((key) => key !== "form-name")).toEqual([
      ...APPLICATION_FORM_FIELDS,
    ]);
    expect(body.get("message")).toBe("'=1+1");
    expect(body.get("vaga")).toBe("product-designer-senior");
  });

  it("reports success or a fixed error from the Netlify post", async () => {
    const ok = vi.fn(async () => new Response("", { status: 200 }));
    expect(await submitApplication(validApplication, ok)).toEqual({ status: "success" });
    const failing = vi.fn(async () => new Response("", { status: 500 }));
    expect(await submitApplication(validApplication, failing)).toEqual({
      status: "error",
      message:
        "Não conseguimos enviar sua candidatura agora. Verifique a conexão e tente de novo em alguns minutos.",
    });
  });
});
