"use client";

import { useEffect, useRef, useState } from "react";
import { Container } from "@/components/layout/container";
import { tenderCopy } from "@/config/tender-search";
import { useNearViewport } from "@/hooks/use-near-viewport";
import { searchTenders, type Tender } from "@/lib/tender-search";
import { TenderCard } from "./tender-card";

interface SimilarTendersProps {
  tender: Tender;
}

const MAX_SIMILAR = 3;
const TITLE_ID = "similar-tenders-title";

export const SimilarTenders = ({ tender }: SimilarTendersProps) => {
  const sectionRef = useRef<HTMLElement>(null);
  const isNear = useNearViewport(sectionRef, "200px 0px");
  const [similar, setSimilar] = useState<Tender[] | null>(null);
  const [isHidden, setIsHidden] = useState(false);

  useEffect(() => {
    if (!isNear) return;
    const controller = new AbortController();
    void searchTenders(tender.city, 1, { signal: controller.signal }).then((result) => {
      if (controller.signal.aborted) return;
      const found =
        result.status === "success"
          ? result.tenders
              .filter((candidate) => candidate.id !== tender.id && candidate.city === tender.city)
              .slice(0, MAX_SIMILAR)
          : [];
      if (found.length === 0) setIsHidden(true);
      else setSimilar(found);
    });
    return () => controller.abort();
  }, [isNear, tender.city, tender.id]);

  if (isHidden || !tender.city) return null;

  return (
    <section
      ref={sectionRef}
      data-similar-tenders
      data-tone={isNear ? "dark" : undefined}
      aria-labelledby={isNear ? TITLE_ID : undefined}
      aria-busy={isNear && similar === null}
      className={isNear ? "relative isolate overflow-hidden bg-mesh-dark text-snow" : undefined}
    >
      {isNear && (
        <Container className="flex max-w-[1040px] flex-col gap-6 py-10 md:py-14">
          <h2 id={TITLE_ID} className="font-display text-headline-md text-snow">
            {tenderCopy.similarTitle}
          </h2>
          {similar ? (
            <ul className="grid gap-3 md:grid-cols-3">
              {similar.map((item, index) => (
                <TenderCard key={item.id} tender={item} position={index} isFirstBatch={false} />
              ))}
            </ul>
          ) : (
            <ul aria-hidden="true" className="grid gap-3 md:grid-cols-3">
              {Array.from({ length: MAX_SIMILAR }, (_, index) => (
                <li key={index} className="h-44 rounded-xl bg-snow/10" data-skeleton />
              ))}
            </ul>
          )}
        </Container>
      )}
    </section>
  );
};
