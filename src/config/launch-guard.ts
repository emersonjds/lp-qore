import { isLegalIdentityComplete } from "../lib/legal";
import { isLaunched } from "../lib/site-metadata";
import type { LegalIdentity } from "../types";
import { legalIdentity } from "./legal-identity";

type Environment = Readonly<Record<string, string | undefined>>;

const PRODUCTION_SITE_URL = "https://qore.com.br";

const isProductionDeploy = (env: Environment): boolean =>
  env.CONTEXT === "production" ||
  (env.NODE_ENV === "production" &&
    env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") === PRODUCTION_SITE_URL);

export const assertLaunchPolicy = (
  env: Environment = process.env,
  legal: LegalIdentity = legalIdentity
): void => {
  if (!isProductionDeploy(env) || !isLaunched(env)) return;
  if (!isLegalIdentityComplete(legal))
    throw new Error("siteConfig.legal must be filled before a production deploy");
};
