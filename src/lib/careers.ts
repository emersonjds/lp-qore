import { careersContent, jobAreas, jobOpenings, workModels } from "@/config/careers";
import { CAREERS_HREF } from "@/config/navigation";
import type { JobAreaId, JobOpening, WorkModelId } from "@/types";
import { isValidEmail, postNetlifyForm } from "./contact-form";
import { isValidBrazilianPhone } from "./phone";
import { absoluteUrl } from "./site-url";
import { toSpreadsheetSafe } from "./spreadsheet-safe";

export const ALL_AREAS = "todas";
export const ALL_MODELS = "todos";

export interface JobFilters {
  area: JobAreaId | typeof ALL_AREAS;
  model: WorkModelId | typeof ALL_MODELS;
}

export const NO_FILTERS: JobFilters = { area: ALL_AREAS, model: ALL_MODELS };

const AREA_PARAM = "area";
const MODEL_PARAM = "modelo";
const DATE_POSTED = "2026-12-11";
const VALID_THROUGH = "2027-03-31";

export const openingHref = (slug: string): string => `${CAREERS_HREF}${slug}/`;

export const findOpening = (slug: string): JobOpening | undefined =>
  jobOpenings.find((opening) => opening.slug === slug);

export const readJobFilters = (search: string): JobFilters => {
  const params = new URLSearchParams(search);
  const area = jobAreas.find((option) => option.id === params.get(AREA_PARAM));
  const model = workModels.find((option) => option.id === params.get(MODEL_PARAM));
  return { area: area?.id ?? ALL_AREAS, model: model?.id ?? ALL_MODELS };
};

export const writeJobFilters = ({ area, model }: JobFilters): string => {
  const params = new URLSearchParams();
  if (area !== ALL_AREAS) params.set(AREA_PARAM, area);
  if (model !== ALL_MODELS) params.set(MODEL_PARAM, model);
  const query = params.toString();
  return query ? `?${query}` : "";
};

export const filterOpenings = (
  openings: readonly JobOpening[],
  { area, model }: JobFilters
): readonly JobOpening[] =>
  openings.filter(
    (opening) =>
      (area === ALL_AREAS || opening.area === area) &&
      (model === ALL_MODELS || opening.model === model)
  );

export const areaLabel = (id: JobAreaId): string =>
  jobAreas.find((option) => option.id === id)?.label ?? id;

export const modelLabel = (id: WorkModelId): string =>
  workModels.find((option) => option.id === id)?.label ?? id;

const htmlList = (title: string, items: readonly string[]): string =>
  `<h2>${title}</h2><ul>${items.map((item) => `<li>${item}</li>`).join("")}</ul>`;

export const buildJobPosting = (opening: JobOpening, siteUrl: string) => {
  const { detail } = careersContent;
  const location =
    opening.model === "remoto"
      ? {
          jobLocationType: "TELECOMMUTE",
          applicantLocationRequirements: { "@type": "Country", name: "Brasil" },
        }
      : {
          jobLocation: {
            "@type": "Place",
            address: {
              "@type": "PostalAddress",
              addressLocality: "São Paulo",
              addressRegion: "SP",
              addressCountry: "BR",
            },
          },
        };
  return {
    "@context": "https://schema.org",
    "@type": "JobPosting",
    title: opening.title,
    description: [
      `<p>${opening.about}</p>`,
      htmlList(detail.responsibilitiesTitle, opening.responsibilities),
      htmlList(detail.requirementsTitle, opening.requirements),
      htmlList(detail.niceToHaveTitle, opening.niceToHave),
    ].join(""),
    datePosted: DATE_POSTED,
    validThrough: VALID_THROUGH,
    employmentType: opening.contract === "CLT" ? "FULL_TIME" : "CONTRACTOR",
    hiringOrganization: {
      "@type": "Organization",
      name: "Qore",
      sameAs: absoluteUrl(siteUrl, "/"),
      logo: absoluteUrl(siteUrl, "/icon.svg"),
    },
    url: absoluteUrl(siteUrl, openingHref(opening.slug)),
    directApply: true,
    ...location,
  };
};

export interface ApplicationValues {
  name: string;
  email: string;
  linkedin: string;
  phone: string;
  vaga: string;
  message: string;
}

type ApplicationFieldName = "name" | "email" | "linkedin" | "phone";
export type ApplicationErrors = Partial<Record<ApplicationFieldName, string>>;

export const APPLICATION_FORM_NAME = "candidatura";
export const APPLICATION_FORM_FIELDS = [
  "name",
  "email",
  "linkedin",
  "phone",
  "vaga",
  "message",
  "bot-field",
] as const;

const FIELD_ORDER: readonly ApplicationFieldName[] = ["name", "email", "linkedin", "phone"];
const LINKEDIN_PROFILE = /^(https?:\/\/)?([\w-]+\.)?linkedin\.com\/\S+$/i;

export const validateApplication = (values: ApplicationValues): ApplicationErrors => {
  const errors: ApplicationErrors = {};
  const email = values.email.trim();
  if (values.name.trim().length < 2) errors.name = "Informe seu nome.";
  if (!email) errors.email = "Informe seu e-mail.";
  else if (!isValidEmail(email))
    errors.email = "Informe um e-mail válido, como nome@empresa.com.br.";
  if (!LINKEDIN_PROFILE.test(values.linkedin.trim()))
    errors.linkedin = "Informe o link do seu perfil no LinkedIn, como linkedin.com/in/seu-nome.";
  if (values.phone.trim() && !isValidBrazilianPhone(values.phone))
    errors.phone = "Informe um telefone com DDD, como (11) 98765-4321.";
  return errors;
};

export const firstInvalidApplicationField = (
  errors: ApplicationErrors
): ApplicationFieldName | undefined => FIELD_ORDER.find((field) => errors[field] !== undefined);

export const encodeApplication = (values: ApplicationValues): string =>
  new URLSearchParams({
    "form-name": APPLICATION_FORM_NAME,
    name: toSpreadsheetSafe(values.name.trim()),
    email: toSpreadsheetSafe(values.email.trim()),
    linkedin: toSpreadsheetSafe(values.linkedin.trim()),
    phone: values.phone,
    vaga: values.vaga,
    message: toSpreadsheetSafe(values.message.trim()),
    "bot-field": "",
  }).toString();

type SubmitApplicationResult = { status: "success" } | { status: "error"; message: string };

export const submitApplication = async (
  values: ApplicationValues,
  fetcher: typeof fetch = fetch
): Promise<SubmitApplicationResult> =>
  (await postNetlifyForm(encodeApplication(values), fetcher))
    ? { status: "success" }
    : { status: "error", message: careersContent.form.error };
