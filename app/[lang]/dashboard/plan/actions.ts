"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/modules/auth/server";
import { parseStatement, type StatementIssue } from "@/modules/billing";
import { currentSubscriptionFor, endPlan, keepPlan, withdraw } from "@/modules/billing/server";
import { href } from "@/modules/i18n";
import { actionLocale } from "@/app/_lib/action-locale";
import { requestOrigin } from "@/app/_lib/origin";

export type CancelState = {
  error?: Exclude<StatementIssue, "contract"> | "changed" | "not-possible" | "failed";
  values?: { name: string; email: string };
};

/** What is cancelled comes from the page; whose contract it is always comes from the session. */
export type CancelTarget = { what: "plan" } | { what: "plan-end" } | { what: "pack"; orderId: string };

export async function cancelContract(target: CancelTarget, _prev: CancelState, form: FormData): Promise<CancelState> {
  const locale = await actionLocale();
  const values = { name: String(form.get("name") ?? "").slice(0, 300), email: String(form.get("email") ?? "").slice(0, 300) };
  const user = await getCurrentUser();
  if (!user) redirect(href(locale, "/login"));
  // Ending a plan asks for nothing: the person is signed in, and the confirmation goes to their account.
  const statement = parseStatement(target.what === "plan-end" ? { name: user.email.split("@")[0], email: user.email } : values);
  if (!statement.ok) return { error: statement.issue === "email" ? "email" : "name", values };

  let id: string | null = null;
  try {
    const common = { userId: user.id, statement: statement.value, locale, siteOrigin: await requestOrigin() };
    if (target.what === "plan-end") {
      id = await endPlan(common);
      if (!id) return { error: "not-possible", values };
    } else {
      const plan = target.what === "plan" ? await currentSubscriptionFor(user.id) : null;
      if (target.what === "plan" && !plan) return { error: "not-possible", values };
      const result = await withdraw({
        ...common,
        ref: target.what === "pack" ? { orderId: String(target.orderId) } : { subscriptionId: plan!.id },
        contract: target.what === "pack" ? "pack" : plan!.plan,
        expectedRefund: Number(form.get("refund")),
      });
      if (!result.ok) {
        // The page is drawn again with the new amount next to the message.
        revalidatePath("/[lang]/dashboard", "layout");
        return { error: result.reason, values };
      }
      id = result.id;
    }
  } catch (error) {
    console.error("[cancel] failed", error);
    return { error: "failed", values };
  }
  revalidatePath("/[lang]/dashboard", "layout");
  redirect(href(locale, `/dashboard/cancelled/${id}`));
}

export async function keepPlanAction(): Promise<{ failed?: boolean }> {
  try {
    const user = await getCurrentUser();
    if (!user || !(await keepPlan(user.id))) return { failed: true };
  } catch (error) {
    console.error("[cancel] keep plan failed", error);
    return { failed: true };
  }
  revalidatePath("/[lang]/dashboard", "layout");
  return {};
}
