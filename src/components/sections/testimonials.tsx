import { Star } from "lucide-react";
import { SectionWrapper } from "@/components/layout/section-wrapper";
import { testimonialsContent } from "@/config/testimonials";
import { formatTenure, getInitials } from "@/lib/testimonials";
import type { Testimonial } from "@/types";
import { TestimonialsCarousel } from "./testimonials-carousel";

interface TestimonialsProps {
  items: readonly Testimonial[];
}

const TestimonialCard = ({ testimonial }: { testimonial: Testimonial }) => (
  <figure className="flex h-full flex-col gap-4 rounded-xl border border-dashed border-input bg-card p-6 shadow-xs">
    <span className="self-start rounded-full bg-surface-low px-2 py-0.5 text-caption text-muted-foreground">
      {testimonialsContent.badge}
    </span>
    <div
      role="img"
      aria-label={testimonialsContent.labels.rating(testimonial.rating)}
      className="flex gap-0.5 text-primary"
    >
      {Array.from({ length: testimonial.rating }, (_, position) => (
        <Star key={position} aria-hidden="true" className="size-4 fill-current" />
      ))}
    </div>
    <blockquote className="flex-1 text-body-md text-foreground">{testimonial.quote}</blockquote>
    <figcaption className="flex items-center gap-3">
      <span
        aria-hidden="true"
        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-tint text-label-md text-primary"
      >
        {getInitials(testimonial.name)}
      </span>
      <span className="flex flex-col text-caption text-muted-foreground">
        <span className="text-label-md text-foreground">{testimonial.name}</span>
        <span>
          {testimonial.role}, {testimonial.company}
        </span>
        <span>{formatTenure(testimonial.tenureMonths)}</span>
      </span>
    </figcaption>
  </figure>
);

export const Testimonials = ({ items }: TestimonialsProps) => (
  <SectionWrapper
    id={testimonialsContent.id}
    aria-labelledby="testimonials-title"
    className="section-deferred"
  >
    <div data-reveal className="reveal mb-10 max-w-2xl">
      <p className="text-label-sm tracking-wider text-primary uppercase">
        {testimonialsContent.eyebrow}
      </p>
      <h2 id="testimonials-title" className="mt-2 text-headline-lg-mobile md:text-headline-lg">
        {testimonialsContent.title}
      </h2>
      <p className="mt-2 text-body-lg text-muted-foreground">{testimonialsContent.description}</p>
    </div>
    <TestimonialsCarousel>
      {items.map((testimonial) => (
        <TestimonialCard key={testimonial.name} testimonial={testimonial} />
      ))}
    </TestimonialsCarousel>
  </SectionWrapper>
);
