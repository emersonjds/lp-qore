import { isLegalIdentityComplete } from "../lib/legal";
import { isLaunched } from "../lib/site-metadata";
import type { LegalIdentity, PlaceholderBlock } from "../types";
import { team } from "./about";
import { legalIdentity } from "./legal-identity";
import { plans } from "./plans";
import { testimonials } from "./testimonials";

type Environment = Readonly<Record<string, string | undefined>>;

const PRODUCTION_SITE_URL = "https://qore.com.br";
const FAKE_MARKER = /exemplo|modelo ltda|nome exemplo|r\$ 000|lorem/i;

export const placeholderCopy = {
  bar: "Conteúdo de exemplo: não aparece no site publicado",
  badgePrefix: "Exemplo:",
} as const;

export const placeholderBlocks: readonly PlaceholderBlock<unknown>[] = [testimonials, plans, team];

export const arePlaceholdersEnabled = (env: Environment = process.env): boolean =>
  env.NEXT_PUBLIC_SHOW_PLACEHOLDERS === "true";

const isProductionDeploy = (env: Environment): boolean =>
  env.CONTEXT === "production" ||
  (env.NODE_ENV === "production" &&
    env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") === PRODUCTION_SITE_URL);

export const assertPlaceholderPolicy = (
  env: Environment = process.env,
  legal: LegalIdentity = legalIdentity
): void => {
  if (!isProductionDeploy(env) || !isLaunched(env)) return;
  if (arePlaceholdersEnabled(env))
    throw new Error("NEXT_PUBLIC_SHOW_PLACEHOLDERS=true is not allowed on a production deploy");
  if (!isLegalIdentityComplete(legal))
    throw new Error("siteConfig.legal must be filled before a production deploy");
};

export const resolveBlock = <T>(
  block: PlaceholderBlock<T>,
  env: Environment = process.env
): readonly T[] | null => (block.placeholder && !arePlaceholdersEnabled(env) ? null : block.items);

const collectStrings = (value: unknown): string[] => {
  if (typeof value === "string") return [value];
  if (value === null || typeof value !== "object") return [];
  return Object.values(value).flatMap(collectStrings);
};

export const findFakeMarkers = (block: PlaceholderBlock<unknown>): string[] =>
  block.placeholder
    ? []
    : collectStrings(block.items).filter(
        (text) => FAKE_MARKER.test(text) || text.includes("/placeholders/")
      );

export const placeholderStrings = (blocks: readonly PlaceholderBlock<unknown>[]): string[] =>
  blocks
    .filter((block) => block.placeholder)
    .flatMap((block) => collectStrings(block.items))
    .filter((text) => /\s/.test(text.trim()));
