import { testimonialsContent } from "@/config/testimonials";

export const getInitials = (name: string): string => {
  const words = name.trim().split(/\s+/);
  const first = words[0]?.[0] ?? "";
  const last = words.length > 1 ? (words[words.length - 1]?.[0] ?? "") : "";
  return `${first}${last}`.toUpperCase();
};

export const formatTenure = (months: number): string =>
  `${testimonialsContent.tenurePrefix} ${months} ${months === 1 ? "mês" : "meses"}`;
