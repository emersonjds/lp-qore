"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Children, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { testimonialsContent } from "@/config/testimonials";
import { prefersReducedMotion } from "@/lib/motion-preferences";
import { cn } from "@/lib/utils";

interface TestimonialsCarouselProps {
  children: ReactNode;
}

const { labels } = testimonialsContent;

const readPerView = (): number =>
  window.matchMedia("(min-width: 1440px)").matches
    ? 3
    : window.matchMedia("(min-width: 1024px)").matches
      ? 2
      : 1;

export const TestimonialsCarousel = ({ children }: TestimonialsCarouselProps) => {
  const slides = Children.toArray(children);
  const total = slides.length;
  const trackRef = useRef<HTMLDivElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [perView, setPerView] = useState(1);
  const [visible, setVisible] = useState<readonly number[]>([]);

  useEffect(() => {
    const update = () => setPerView(readPerView());
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    const shown = new Set<number>();
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const index = slideRefs.current.findIndex((slide) => slide === entry.target);
          if (entry.isIntersecting) shown.add(index);
          else shown.delete(index);
        });
        setVisible([...shown].sort((left, right) => left - right));
      },
      { root: trackRef.current, threshold: 0.6 }
    );
    slideRefs.current.forEach((slide) => slide && observer.observe(slide));
    return () => observer.disconnect();
  }, [total]);

  const first = visible[0] ?? 0;
  const last = visible[visible.length - 1] ?? perView - 1;
  const pages = Math.ceil(total / perView);
  const activePage = last >= total - 1 ? pages - 1 : Math.floor(first / perView);

  const scrollToSlide = (index: number) => {
    const target = slideRefs.current[Math.min(total - 1, Math.max(0, index))];
    trackRef.current?.scrollTo({
      left: target?.offsetLeft ?? 0,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const targets: Record<string, number> = {
      ArrowLeft: first - 1,
      ArrowRight: first + 1,
      Home: 0,
      End: total - 1,
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    scrollToSlide(target);
  };

  return (
    <div role="group" aria-roledescription="carrossel" aria-label={labels.carousel}>
      <div
        ref={trackRef}
        role="region"
        aria-label={labels.track}
        aria-live="off"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        className="relative -mx-4 flex snap-x snap-mandatory scroll-px-4 [scrollbar-width:none] gap-4 overflow-x-auto px-4 pb-2 md:mx-0 md:scroll-px-0 md:px-0 lg:gap-6"
      >
        {slides.map((slide, index) => (
          <div
            key={index}
            ref={(element) => {
              slideRefs.current[index] = element;
            }}
            role="group"
            aria-roledescription="slide"
            aria-label={labels.slide(index + 1, total)}
            className="w-[85%] shrink-0 snap-start min-[1440px]:w-[calc((100%-48px)/3)] sm:w-[calc(50%-8px)] lg:w-[calc(50%-12px)]"
          >
            {slide}
          </div>
        ))}
      </div>
      {total > 1 && (
        <div className="mt-6 flex items-center justify-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={labels.previous}
            disabled={first === 0}
            onClick={() => scrollToSlide(first - perView)}
          >
            <ChevronLeft aria-hidden="true" className="size-5" />
          </Button>
          <div className="flex items-center">
            {Array.from({ length: pages }, (_, page) => (
              <button
                key={page}
                type="button"
                aria-label={labels.dot(page + 1, pages)}
                aria-current={page === activePage ? "true" : undefined}
                onClick={() => scrollToSlide(page * perView)}
                className="group flex size-11 items-center justify-center rounded-full"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-2 rounded-full bg-input transition-colors",
                    page === activePage && "bg-primary"
                  )}
                />
              </button>
            ))}
          </div>
          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label={labels.next}
            disabled={last >= total - 1}
            onClick={() => scrollToSlide(first + perView)}
          >
            <ChevronRight aria-hidden="true" className="size-5" />
          </Button>
        </div>
      )}
    </div>
  );
};
