import { SectionWrapper } from "@/components/layout/section-wrapper";
import { accessibleLabels } from "@/config/accessible-labels";
import { coverageContent, coverageMunicipalities } from "@/config/coverage";
import { MarqueeToggle } from "./marquee-toggle";

const STRIP_ID = "cobertura-brasoes";
const credited = coverageMunicipalities.filter((municipality) => municipality.attribution);

const Track = ({ isDuplicate }: { isDuplicate: boolean }) => (
  <ul aria-hidden={isDuplicate ? "true" : undefined} inert={isDuplicate} className="marquee-track">
    {coverageMunicipalities.map((municipality) => (
      <li key={municipality.slug}>
        <figure className="flex h-24 w-22 flex-col items-center justify-center gap-1 rounded-lg bg-card p-2 shadow-xs md:h-28 md:w-26">
          <img
            src={municipality.src}
            alt={isDuplicate ? "" : `${coverageContent.altPrefix} ${municipality.name}`}
            width={municipality.width}
            height={municipality.height}
            loading="lazy"
            decoding="async"
            className="h-14 w-auto object-contain"
          />
          <figcaption
            aria-hidden="true"
            className="line-clamp-2 text-center text-[12px] leading-tight text-muted-foreground"
          >
            {municipality.name}
          </figcaption>
        </figure>
      </li>
    ))}
  </ul>
);

export const CoverageMarquee = () => (
  <SectionWrapper id="cobertura" aria-labelledby="coverage-title" className="section-deferred">
    <div data-reveal className="reveal max-w-3xl">
      <p className="text-label-sm tracking-wider text-primary uppercase">
        {coverageContent.eyebrow}
      </p>
      <h2 id="coverage-title" className="mt-2 text-headline-lg-mobile md:text-headline-lg">
        {coverageContent.title}
      </h2>
      <p className="mt-2 text-body-lg text-muted-foreground">{coverageContent.caption}</p>
    </div>
    <div
      id={STRIP_ID}
      role="region"
      aria-label={accessibleLabels.coverageStrip}
      data-paused="false"
      className="marquee relative -mx-4 mt-8 flex overflow-hidden py-2 md:mx-0"
    >
      <Track isDuplicate={false} />
      <Track isDuplicate />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 hidden w-16 bg-gradient-to-r from-background md:block"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 hidden w-16 bg-gradient-to-l from-background md:block"
      />
    </div>
    <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
      <div className="max-w-3xl text-caption text-muted-foreground">
        <p>{coverageContent.sources}</p>
        <p className="mt-1">{coverageContent.disclaimer}</p>
        {credited.length > 0 && (
          <details className="mt-2">
            <summary className="inline-flex min-h-11 cursor-pointer items-center">
              {coverageContent.creditsTitle}
            </summary>
            <ul>
              {credited.map((municipality) => (
                <li key={municipality.slug}>
                  {municipality.name}:{" "}
                  <a href={municipality.source} className="underline">
                    {municipality.attribution}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
      <MarqueeToggle stripId={STRIP_ID} />
    </div>
  </SectionWrapper>
);
