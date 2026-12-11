import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/layout/json-ld";
import { JobDetail } from "@/components/sections/job-detail";
import { jobOpenings } from "@/config/careers";
import { siteConfig } from "@/config/site";
import { buildJobPosting, findOpening, openingHref } from "@/lib/careers";
import { buildPageMetadata } from "@/lib/site-metadata";

interface JobPageProps {
  params: Promise<{ slug: string }>;
}

export const dynamicParams = false;

export const generateStaticParams = () => jobOpenings.map(({ slug }) => ({ slug }));

const loadOpening = async (params: JobPageProps["params"]) => {
  const opening = findOpening((await params).slug);
  if (!opening) notFound();
  return opening;
};

export const generateMetadata = async ({ params }: JobPageProps): Promise<Metadata> => {
  const opening = await loadOpening(params);
  return buildPageMetadata({
    siteName: siteConfig.name,
    title: opening.title,
    description: opening.summary,
    path: openingHref(opening.slug),
  });
};

const JobPage = async ({ params }: JobPageProps) => {
  const opening = await loadOpening(params);
  return (
    <main id="conteudo" tabIndex={-1}>
      <JsonLd data={buildJobPosting(opening, siteConfig.url)} />
      <JobDetail opening={opening} />
    </main>
  );
};

export default JobPage;
