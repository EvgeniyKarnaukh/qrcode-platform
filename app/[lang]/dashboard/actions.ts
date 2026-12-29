"use server";

import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/modules/auth/server";
import { getDestinationIssue, normalizeHttpUrl, normalizeName } from "@/modules/codes";
import { getCodeById, updateOwnedCode } from "@/modules/codes/server";
import { dynamicContentFromForm } from "@/app/_lib/dynamic-content";
import { screenDestination } from "@/modules/safety/server";
import safetyMessages from "@/messages/safety";
import siteMessages from "@/messages/site";
import packsMessages from "@/messages/packs";
import generatorMessages, { type GeneratorMessages } from "@/messages/generator";
import workspaceMessages from "@/messages/workspaces";
import type { DynamicContent } from "@/app/_lib/dynamic-content";
import { actionLocale } from "@/app/_lib/action-locale";
import { styleFromForm } from "@/app/_lib/style-form";
import { createBrandKit, deleteBrandKit, getBrandKit, listBrandKits, renameBrandKit } from "@/modules/brand-kits/server";
import type { KitError, KitView } from "@/modules/brand-kits";
import type { QrStyle } from "@/modules/qr-render";
import brandMessages, { type BrandKitMessages } from "@/messages/brand-kits";
import { DEFAULT_LOCALE, href, isLocale } from "@/modules/i18n";
import { getAccountContext, hasPermission } from "@/modules/workspaces/server";

/** The account the signed-in person edits codes in, if their role allows editing (ADR 0010). */
async function editingAccount(): Promise<string | null> {
  const user = await getCurrentUser();
  if (!user) return null;
  const account = await getAccountContext(user.id, user.email);
  return hasPermission(account, "codes.edit") ? account.accountId : null;
}

type ContentIssue = Extract<DynamicContent, { ok: false }>["issue"];

/** Text for a content problem in the page language; the form itself shows which field it is. */
function contentError(issue: ContentIssue, m: GeneratorMessages, copy: { empty: string; "too-long": string; unsafe: string }): string {
  if (issue === "empty" || issue === "too-long" || issue === "unsafe") return copy[issue];
  if (issue in m.issues.url) return m.issues.url[issue as keyof GeneratorMessages["issues"]["url"]];
  const text = m.issues[issue as keyof GeneratorMessages["issues"]];
  return typeof text === "string" ? text : copy.empty;
}

export interface EditState {
  error?: string;
  saved?: boolean;
}

export async function saveCode(codeId: string, _prev: EditState, form: FormData): Promise<EditState> {
  const locale = await actionLocale();
  const [site, workspace] = await Promise.all([siteMessages.load(locale), workspaceMessages.load(locale)]);
  const user = await getCurrentUser();
  if (!user) return { error: workspace.errors.signedOut };
  const accountId = await editingAccount();
  if (!accountId) return { error: workspace.errors.notAllowed };

  // A code keeps its kind: a link stays a link, a hosted-page code (vCard, Wi-Fi…) keeps its page.
  const existing = await getCodeById(codeId);
  if (!existing || existing.ownerId !== accountId) return { error: site.dashboardUi.notEditable };
  const content = await dynamicContentFromForm(form, "edit", codeId);
  if (
    (["url","page"].includes(existing.contentType)) !== (content.kind === "website") ||
    (content.kind !== "website" && content.ok && content.contentType !== existing.contentType)
  ) {
    return { error: site.dashboardUi.notEditable };
  }
  if (content.kind !== "website") {
    if (!content.ok) return { error: contentError(content.issue, await generatorMessages.load(locale), site.formUi.contentErrors) };
    const saved = await updateOwnedCode(accountId, codeId, {
      destination: content.destination,
      name: normalizeName(String(form.get("name") ?? "")),
      content_type: content.contentType,
    }, existing.contentType);
    if (!saved) return { error: site.dashboardUi.notEditable };
    revalidatePath("/[lang]/dashboard", "page");
    revalidatePath("/[lang]/dashboard/codes/[id]", "page");
    return { saved: true };
  }

  const rawDestination = String(form.get("destination") ?? "");
  const issue = getDestinationIssue(rawDestination);
  if (issue) return { error: (await packsMessages.load(locale)).bulk.form.destination[issue] };

  const destination = normalizeHttpUrl(rawDestination);
  const screen = await screenDestination(destination, "edit", codeId);
  if (!screen.allowed) return { error: (await safetyMessages.load(locale)).unsafeLink };

  const updated = await updateOwnedCode(accountId, codeId, {
    destination,
    name: normalizeName(String(form.get("name") ?? "")),
    content_type:"url",
  }, existing.contentType);
  if (!updated) return { error: site.dashboardUi.notEditable };
  revalidatePath("/[lang]/dashboard", "page");
  revalidatePath("/[lang]/dashboard/codes/[id]", "page");
  return { saved: true };
}

/** Archive only hides the code here; it keeps redirecting (ADR 0003). */
export async function setArchived(codeId: string, archived: boolean): Promise<void> {
  const accountId = await editingAccount();
  if (!accountId) return;
  await updateOwnedCode(accountId, codeId, { status: archived ? "archived" : "active" });
  revalidatePath("/[lang]/dashboard", "page");
  revalidatePath("/[lang]/dashboard/codes/[id]", "page");
}

export type DesignState = { saved?: boolean; error?: "signed-out" | "not-saved" };

/** Saves the picture design only. The link inside the code never changes (ADR 0004). */
export async function saveDesign(codeId: string, _prev: DesignState, form: FormData): Promise<DesignState> {
  const accountId = await editingAccount();
  if (!accountId) return { error: (await getCurrentUser()) ? "not-saved" : "signed-out" };
  const updated = await updateOwnedCode(accountId, codeId, { style: styleFromForm(form.get("style")) });
  if (!updated) return { error: "not-saved" };
  revalidatePath("/[lang]/dashboard", "page");
  revalidatePath("/[lang]/dashboard/codes/[id]", "page");
  return { saved: true };
}

// C-09: brand kits. Each entry point re-resolves the selected account and role.

export type KitActionState = { saved?: boolean; error?: KitError };
export type ApplyKitState = KitActionState & { style?: QrStyle; revision?: number; kitId?: string };
export type KitOptions = { t: BrandKitMessages; view?: KitView; error?: KitError; link: string; pricing: string };

async function kitAccount() {
  const user = await getCurrentUser();
  return user ? getAccountContext(user.id, user.email) : null;
}

function refreshKits() {
  revalidatePath("/[lang]/dashboard/brand-kits", "page");
  revalidatePath("/[lang]/dashboard", "page");
  revalidatePath("/[lang]/dashboard/codes/[id]", "page");
}

export async function loadBrandKitOptions(codeId: string, requestedLocale: string): Promise<KitOptions> {
  const locale = isLocale(requestedLocale) ? requestedLocale : DEFAULT_LOCALE;
  const [account, t] = await Promise.all([kitAccount(), brandMessages.load(locale)]);
  const base = { t, link: href(locale, "/dashboard/brand-kits"), pricing: href(locale, "/pricing") };
  if (!account) return { ...base, error: "signedOut" };
  if (!hasPermission(account, "codes.edit")) return { ...base, error: "notAllowed" };
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(codeId)) return { ...base, error: "notFound" };
  const code = await getCodeById(codeId);
  if (!code || code.ownerId !== account.accountId) return { ...base, error: "notFound" };
  const result = await listBrandKits(account);
  return result.ok ? { ...base, view: result.view } : { ...base, error: result.error };
}

export async function createKit(_prev: KitActionState, form: FormData): Promise<KitActionState> {
  const account = await kitAccount();
  if (!account) return { error: "signedOut" };
  const result = await createBrandKit(account, form.get("kitName"), form.get("style"));
  if (!result.ok) return { error: result.error };
  refreshKits();
  return { saved: true };
}

export async function saveKitFromDesign(codeId: string, _prev: KitActionState, form: FormData): Promise<KitActionState> {
  const account = await kitAccount();
  if (!account) return { error: "signedOut" };
  if (!hasPermission(account, "codes.edit")) return { error: "notAllowed" };
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(codeId)) return { error: "notFound" };
  const code = await getCodeById(codeId);
  if (!code || code.ownerId !== account.accountId) return { error: "notFound" };
  const result = await createBrandKit(account, form.get("kitName"), form.get("style"));
  if (!result.ok) return { error: result.error };
  refreshKits();
  return { saved: true };
}

export async function renameKit(id: string, _prev: KitActionState, form: FormData): Promise<KitActionState> {
  const account = await kitAccount();
  if (!account) return { error: "signedOut" };
  const result = await renameBrandKit(account, id, form.get("kitName"));
  if (!result.ok) return { error: result.error };
  refreshKits();
  return { saved: true };
}

export async function deleteKit(id: string, prev: KitActionState, form: FormData): Promise<KitActionState> {
  void prev;
  void form;
  const account = await kitAccount();
  if (!account) return { error: "signedOut" };
  const result = await deleteBrandKit(account, id);
  if (!result.ok) return { error: result.error };
  refreshKits();
  return { saved: true };
}

export async function applyKit(codeId: string, prev: ApplyKitState, form: FormData): Promise<ApplyKitState> {
  // The choice goes back even with an error, so the list keeps showing it.
  const picked = form.get("kitId");
  prev = { ...prev, kitId: typeof picked === "string" ? picked : undefined };
  const account = await kitAccount();
  if (!account) return { ...prev, saved: false, error: "signedOut" };
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(codeId)) return { ...prev, saved: false, error: "notFound" };
  const result = await getBrandKit(account, picked);
  if (!result.ok) return { ...prev, saved: false, error: result.error };
  // The actual write takes the existing style-only action, including its own role
  // and ownership checks, updateOwnedCode and syncEdge. No direct codes write.
  const design = new FormData();
  design.set("style", JSON.stringify(result.kit.style));
  const saved = await saveDesign(codeId, {}, design);
  if (!saved.saved) return { ...prev, saved: false, error: saved.error === "signed-out" ? "signedOut" : "failed" };
  return { saved: true, style: result.kit.style, revision: (prev.revision ?? 0) + 1, kitId: result.kit.id };
}
