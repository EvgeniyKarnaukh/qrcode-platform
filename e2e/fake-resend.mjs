// Test-server preload only. Capture transactional email locally, never contact real Resend.
// Supabase's own magic-link emails still go to Mailpit via local SMTP.
const originalFetch = globalThis.fetch.bind(globalThis);
globalThis.fetch = async (input, init) => {
  const url = typeof input === "string" || input instanceof URL ? new URL(input) : new URL(input.url);
  if (url.origin === "https://api.resend.com") {
    const supabase = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://invalid");
    if (process.env.RESEND_API_KEY !== "re_e2e_fake" || !["localhost", "127.0.0.1"].includes(supabase.hostname)) {
      throw new Error("fake Resend requires the local E2E environment");
    }
    const request = new Request(input, init);
    if (url.pathname !== "/emails" || request.method !== "POST") throw new Error("unexpected local fake Resend request");
    return originalFetch("http://localhost:12111/__emails", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: await request.text(),
    });
  }
  return originalFetch(input, init);
};
