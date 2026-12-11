import type { Metadata } from "next";
import { JsonLd } from "@/components/layout/json-ld";
import { Contact } from "@/components/sections/contact";
import { contactContent } from "@/config/home-content";
import { CONTACT_HREF } from "@/config/navigation";
import { siteConfig } from "@/config/site";
import { buildPageMetadata } from "@/lib/site-metadata";
import { buildBreadcrumbs } from "@/lib/structured-data";

export const metadata: Metadata = buildPageMetadata({
  siteName: siteConfig.name,
  title: contactContent.title,
  description: contactContent.description,
  path: CONTACT_HREF,
});

const ContactPage = () => (
  <main id="conteudo" tabIndex={-1}>
    <JsonLd
      data={buildBreadcrumbs({
        siteName: siteConfig.name,
        siteUrl: siteConfig.url,
        page: { name: contactContent.title, path: CONTACT_HREF },
      })}
    />
    <Contact />
  </main>
);

export default ContactPage;
