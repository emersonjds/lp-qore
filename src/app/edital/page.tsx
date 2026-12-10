import type { Metadata } from "next";
import { TenderPreview } from "@/components/sections/tender-preview";
import { siteConfig } from "@/config/site";
import { tenderPageMetadata } from "@/config/tender-search";

export const metadata: Metadata = {
  title: tenderPageMetadata.title,
  description: tenderPageMetadata.description,
  alternates: { canonical: "/edital/" },
  robots: { index: false, follow: true },
};

const TenderPage = () => <TenderPreview appUrl={siteConfig.appUrl} />;

export default TenderPage;
