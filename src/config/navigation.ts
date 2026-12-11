import type { NavLink } from "@/types";

export const CONTACT_HREF = "/contato/";
export const PRIVACY_HREF = "/privacidade/";
export const CAREERS_HREF = "/carreiras/";
export const SEARCH_FIELD_ID = "busca";

export const CONTACT_LABEL = "Fale com nosso time";

export const headerNav: readonly NavLink[] = [
  { label: "Produto", href: "/#funcionalidades" },
  { label: "Como funciona", href: "/#como-funciona" },
  { label: "Planos", href: "/#planos" },
  { label: "FAQ", href: "/#faq" },
];

export const footerColumns: readonly { title: string; links: readonly NavLink[] }[] = [
  {
    title: "Produto",
    links: [
      { label: "Buscar editais", href: "/#busca-editais" },
      { label: "Funcionalidades", href: "/#funcionalidades" },
      { label: "Como funciona", href: "/#como-funciona" },
      { label: "Planos", href: "/#planos" },
      { label: "Perguntas frequentes", href: "/#faq" },
    ],
  },
  {
    title: "Empresa",
    links: [
      { label: "Quem somos", href: "/#quem-somos" },
      { label: CONTACT_LABEL, href: CONTACT_HREF },
      { label: "Carreiras", href: CAREERS_HREF },
      { label: "Política de Privacidade", href: PRIVACY_HREF },
    ],
  },
];
