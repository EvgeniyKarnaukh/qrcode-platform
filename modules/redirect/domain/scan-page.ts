/**
 * The small page a scan shows when there is nothing to open. One function for the Worker and
 * the app, so both look the same. Texts come from messages/scan-pages: never user input.
 */
export function scanPage(
  status: 404 | 410 | 503,
  lang: string,
  { title, text }: { title: string; text: string },
  extraHeaders: Record<string, string> = {},
): Response {
  const html = `<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title></head><body style="font-family:system-ui,sans-serif;max-width:36rem;margin:15vh auto;padding:0 1rem;line-height:1.5;color:#0b2a3b;background:#f6fbfa"><h1>${title}</h1><p>${text}</p></body></html>`;
  return new Response(html, {
    status,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", ...extraHeaders },
  });
}
