import { Container } from "@/components/layout/container";
import { accessibleLabels } from "@/config/accessible-labels";
import { coverageContent, coverageMunicipalities } from "@/config/coverage";

const credited = coverageMunicipalities.filter((municipality) => municipality.attribution);

const Track = ({ isDuplicate }: { isDuplicate: boolean }) => (
  <ul aria-hidden={isDuplicate ? "true" : undefined} inert={isDuplicate} className="marquee-track">
    {coverageMunicipalities.map((municipality) => (
      <li key={municipality.slug}>
        <figure className="flex size-24 flex-col items-center justify-center gap-1.5 rounded-xl bg-white p-3 md:size-28">
          <img
            src={municipality.src}
            alt={isDuplicate ? "" : `${coverageContent.altPrefix} ${municipality.name}`}
            width={municipality.width}
            height={municipality.height}
            loading="lazy"
            decoding="async"
            className="h-12 w-auto object-contain"
          />
          <figcaption
            aria-hidden="true"
            className="line-clamp-2 text-center text-caption leading-tight text-ink-900"
          >
            {municipality.shortName ?? municipality.name}
          </figcaption>
        </figure>
      </li>
    ))}
  </ul>
);

export const CoverageMarquee = () => (
  <section id="cobertura" aria-labelledby="coverage-title" className="mt-20 lg:mt-28">
    <Container>
      <h2
        id="coverage-title"
        className="mx-auto max-w-[24ch] text-center font-display text-headline-xl-mobile text-balance text-snow md:text-headline-xl"
      >
        {coverageContent.title}
      </h2>
      <p className="mt-3 text-center text-eyebrow text-luz-soft uppercase">
        {coverageContent.subtitle}
      </p>
      <div
        role="region"
        aria-label={accessibleLabels.coverageStrip}
        className="marquee relative mt-8 flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)] py-2"
      >
        <Track isDuplicate={false} />
        <Track isDuplicate />
      </div>
      <div className="mx-auto mt-6 max-w-2xl text-center text-label-md text-snow-muted">
        <p>{coverageContent.sources}</p>
        <p className="mt-1">{coverageContent.disclaimer}</p>
        {credited.length > 0 && (
          <details className="mt-2">
            <summary className="inline-flex min-h-11 cursor-pointer items-center hover:text-snow">
              {coverageContent.creditsTitle}
            </summary>
            <ul>
              {credited.map((municipality) => (
                <li key={municipality.slug}>
                  {municipality.name}:{" "}
                  <a href={municipality.source} className="text-luz-soft underline">
                    {municipality.attribution}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </Container>
  </section>
);
