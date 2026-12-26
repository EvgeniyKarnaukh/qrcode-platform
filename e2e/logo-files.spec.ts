import { createHash } from "node:crypto";
import { deflateSync, crc32 } from "node:zlib";
import { expect, test } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { openDashboardCard, decodePng, signInBuyer, uniqueEmail } from "./helpers";

const R2 = "http://localhost:12112";

/** A plain 40 px PNG in a random colour, so every test run has its own file. */
function png(): Buffer {
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const size = Buffer.alloc(4);
    size.writeUInt32BE(data.length);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body));
    return Buffer.concat([size, body, crc]);
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(40, 0);
  header.writeUInt32BE(40, 4);
  header.set([8, 2], 8); // 8 bits, RGB
  const row = Buffer.concat([Buffer.from([0]), ...Array(40).fill(Buffer.from([0, 0, 0].map(() => Math.floor(Math.random() * 256))))]);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header), chunk("IDAT", deflateSync(Buffer.concat(Array(40).fill(row)))), chunk("IEND", Buffer.alloc(0)),
  ]);
}
const idOf = (file: Buffer) => createHash("sha256").update(file).digest("hex");
const design = (logo: object) => ({ v: 1, modules: "rounded", corners: "rounded", foreground: "#141B2B", background: "#FFFFFF", logo, frame: null });

// The steps share one server and one R2 switch, so one browser project is enough.
test("logos live in R2, survive an R2 outage, and unused ones are cleaned up", async ({ page, context, request }, info) => {
  test.skip(info.project.name !== "desktop", "nothing here depends on the screen");
  test.slow();
  const admin = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
  const email = uniqueEmail("logo-files");
  await signInBuyer(context, email);
  const owner = (await admin.auth.admin.generateLink({ type: "magiclink", email })).data.user!.id;

  const addCode = async (name: string, logo: object) => {
    const { data, error } = await admin.from("codes").insert({
      owner_id: owner, slug: `lf${Math.random().toString(36).slice(2, 9)}`, name, destination: "https://example.com/menu",
      status: "active", paid_at: new Date().toISOString(), style: design(logo),
    }).select("id, slug").single();
    expect(error).toBeNull();
    return data as { id: string; slug: string };
  };
  const inR2 = async () => (await (await request.get(`${R2}/__objects`)).json()) as string[];
  const cardOf = (id: string) => page.locator(`[data-testid="code-card"][data-code-id="${id}"]`);
  /** The picture is an <img> with the SVG in its address; the logo is inside that SVG. */
  const showsLogo = (id: string, logo: string) =>
    expect.poll(async () => decodeURIComponent((await cardOf(id).locator("img").first().getAttribute("src")) ?? "").includes(logo)).toBe(true);
  const dataUrl = (file: Buffer) => `data:image/png;base64,${file.toString("base64")}`;

  // 1. Three codes: logo inside the design (as before the move), logo only in R2, plain code for the upload.
  const [oldLogo, r2Logo, dbLogo] = [png(), png(), png()];
  const before = await addCode("Old", { kind: "image", dataUrl: dataUrl(oldLogo) });
  await request.put(`${R2}/__objects/logos/${idOf(r2Logo)}.png`, { data: r2Logo });
  const fromR2 = await addCode("In R2", { kind: "file", file: idOf(r2Logo) });
  const uploaded = await addCode("Upload", { kind: "preset", id: "link" });
  await page.goto("/dashboard");
  await showsLogo(before.id, dataUrl(oldLogo));
  await showsLogo(fromR2.id, dataUrl(r2Logo));

  // 2. Upload a logo in the design editor: the design keeps only the id, the file is in both places.
  const card = await openDashboardCard(cardOf(uploaded.id));
  await card.getByTestId("design-code").click();
  await card.getByTestId("kit-logo").click();
  await card.getByTestId("logo-upload").setInputFiles({ name: "logo.png", mimeType: "image/png", buffer: png() });
  await expect(card.locator('input[name="style"]')).toHaveValue(/data:image\/png/);
  await card.getByTestId("save-design").click();
  await expect.poll(async () => (await admin.from("codes").select("style").eq("id", uploaded.id).single()).data!.style.logo.kind).toBe("file");
  const file = (await admin.from("codes").select("style").eq("id", uploaded.id).single()).data!.style.logo.file as string;
  expect((await admin.from("logo_files").select("r2_bucket").eq("id", file).single()).data).toEqual({ r2_bucket: "e2e-files" });
  expect(await inR2()).toContain(`logos/${file}.png`);
  await page.goto("/dashboard");
  await page.reload();
  await showsLogo(uploaded.id, "data:image/png;base64,");

  // 3. The downloaded picture still scans and still leads to the same printed link.
  await openDashboardCard(cardOf(uploaded.id));
  const [download] = await Promise.all([page.waitForEvent("download"), card.getByTestId("download-png").click()]);
  const chunks: Buffer[] = [];
  for await (const part of await download.createReadStream()) chunks.push(part as Buffer);
  expect((await decodePng(page, Buffer.concat(chunks))).toLowerCase()).toContain(uploaded.slug);

  // 4. R2 is down: a logo this server has never read comes from the database copy.
  const long = new Date(Date.now() - 40 * 86_400_000).toISOString();
  const unused = png();
  expect((await admin.from("logo_files").insert([
    { id: idOf(dbLogo), png: dbLogo.toString("base64"), used_at: long },
    { id: idOf(unused), png: unused.toString("base64"), used_at: long },
  ])).error).toBeNull();
  const fromDb = await addCode("In database", { kind: "file", file: idOf(dbLogo) });
  await request.get(`${R2}/__down?on=1`);
  try {
    await page.goto("/dashboard");
    await showsLogo(fromDb.id, dataUrl(dbLogo));
    expect((await (await request.get("/api/health")).json()).files).toBe("database");
  } finally {
    await request.get(`${R2}/__down?on=0`);
  }

  // 5. The nightly job copies what R2 lacks and removes only files that no design uses.
  const job = await request.get("/api/cron/files", { headers: { authorization: `Bearer ${process.env.CRON_SECRET}` } });
  expect(await job.json()).toMatchObject({ ok: true, deleted: 1 });
  const keys = await inR2();
  expect(keys).toContain(`logos/${idOf(dbLogo)}.png`);
  expect(keys).toContain(`logos/${file}.png`);
  expect(keys).not.toContain(`logos/${idOf(unused)}.png`);
  expect((await admin.from("logo_files").select("id").eq("id", idOf(unused))).data).toEqual([]);
  expect((await request.get("/api/cron/files")).status()).toBe(404);
});
