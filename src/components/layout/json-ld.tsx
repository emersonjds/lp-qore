import { serializeJsonLd } from "@/lib/structured-data";

interface JsonLdProps {
  data: unknown;
}

export const JsonLd = ({ data }: JsonLdProps) => (
  <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }} />
);
