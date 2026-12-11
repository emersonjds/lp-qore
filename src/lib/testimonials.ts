import { testimonialsContent } from "@/config/testimonials";

export const formatTenure = (months: number): string =>
  `${testimonialsContent.tenurePrefix} ${months} ${months === 1 ? "mês" : "meses"}`;
