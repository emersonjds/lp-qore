import { buildLlmsFullTxt } from "@/lib/llms-txt";

export const dynamic = "force-static";

export const GET = () =>
  new Response(buildLlmsFullTxt(), { headers: { "content-type": "text/plain; charset=utf-8" } });
