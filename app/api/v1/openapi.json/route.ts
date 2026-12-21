import { openApiDocument } from "@/modules/api";

/** Public OpenAPI 3.1 description of API v1. */
export function GET() {
  return Response.json(openApiDocument(process.env.SITE_URL ?? "https://lifetimeqrcode.com"), {
    headers: { "Cache-Control": "public, max-age=3600", "Access-Control-Allow-Origin": "*" },
  });
}
