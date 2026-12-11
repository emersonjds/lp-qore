import type { Metadata } from "next";
import { JsonLd } from "@/components/layout/json-ld";
import { CareersOverview } from "@/components/sections/careers";
import { careersContent } from "@/config/careers";
import { CAREERS_HREF } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/lib/site-metadata";
import { buildBreadcrumbs } from "@/lib/structured-data";

export const metadata: Metadata = buildPageMetadata({
  siteName: siteConfig.name,
  title: careersContent.metadata.title,
  description: careersContent.metadata.description,
  path: CAREERS_HREF,
});

const CareersPage = () => (
  <main id="conteudo" tabIndex={-1}>
    <JsonLd
      data={buildBreadcrumbs({
        siteName: siteConfig.name,
        siteUrl: siteConfig.url,
        page: { name: careersContent.metadata.title, path: CAREERS_HREF },
      })}
    />
    <CareersOverview />
  </main>
);

export default CareersPage;
