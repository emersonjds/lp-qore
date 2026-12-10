import type { NavLink } from "@/types";

export const CONTACT_HREF = "/contato/";
export const PRIVACY_HREF = "/privacidade/";
export const SEARCH_FIELD_ID = "busca";

export const footerNavigation: readonly NavLink[] = [
  { label: "Falar com a gente", href: CONTACT_HREF },
  { label: "Política de Privacidade", href: PRIVACY_HREF },
];
