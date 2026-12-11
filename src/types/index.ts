export interface FAQItem {
  question: string;
  answer: string;
}

export interface NavLink {
  label: string;
  href: string;
}

export interface LegalIdentity {
  companyName: string;
  taxId: string;
  city: string;
  state: string;
  contactEmail: string;
  dataProtectionOfficer: string;
}

export interface HowItWorksStep {
  number: string;
  title: string;
  description: string;
}

export interface CoverageMunicipality {
  slug: string;
  name: string;
  shortName?: string;
  src: string;
  width: number;
  height: number;
  source: string;
  license: string;
  attribution: string | null;
}

export interface MarketStat {
  value: string;
  label: string;
  source: string;
  sourceUrl: string;
  checkedOn: string;
}

export interface CompanyBrand {
  name: string;
  monogram: string;
  color: string;
}

export interface Testimonial {
  quote: string;
  name: string;
  role: string;
  city: string;
  avatar: string;
  company: CompanyBrand;
  tenureMonths: number;
  rating: 5;
}

export type JobAreaId =
  "engenharia" | "dados-ia" | "licitacoes-juridico" | "produto-design" | "clientes";
export type WorkModelId = "remoto" | "hibrido-sp";

export interface JobOpening {
  slug: string;
  title: string;
  area: JobAreaId;
  level: string;
  model: WorkModelId;
  contract: "CLT" | "PJ";
  summary: string;
  about: string;
  responsibilities: readonly string[];
  requirements: readonly string[];
  niceToHave: readonly string[];
}

export type PlanId = "essencial" | "profissional" | "consultoria";

export interface Plan {
  id: PlanId;
  name: string;
  audience: string;
  listPrice: number;
  unit: "month" | "cnpj";
  cta: string;
  badge?: string;
  features: readonly string[];
}

export interface PlanComparisonRow {
  label: string;
  values: Record<PlanId, string | boolean>;
}

export interface TeamMember {
  name: string;
  role: string;
  avatar: string;
}

export type FeatureScreenId = "radar" | "resumo" | "checklist" | "prazos" | "proposta" | "equipe";

export interface FeatureTab {
  id: FeatureScreenId;
  label: string;
  title: string;
  description: string;
  bullets: readonly string[];
  note?: string;
}
