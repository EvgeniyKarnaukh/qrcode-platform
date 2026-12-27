"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { answerRequest, type AnswerResult } from "@/modules/billing/server";
import { requestOrigin } from "@/app/_lib/origin";
import { requireAdminAction } from "../_lib/guard";

const UUID = /^[0-9a-f-]{36}$/i;

export async function answerRequestAction(form: FormData) {
  const admin = await requireAdminAction();
  const get = (name: string) => String(form.get(name) ?? "").trim();
  const id = get("id");
  const go = (notice: AnswerResult | "closed" | "note-required" | "failed"): never => {
    revalidatePath("/[lang]/admin", "layout");
    redirect(`/admin/cancellations?${UUID.test(id) ? `id=${id}&` : ""}notice=${notice}`);
  };
  const what = get("do");
  const target = get("target");
  const note = get("note").slice(0, 2000) || null;
  if (!UUID.test(id)) go("failed");
  if (what === "close" && !note) go("note-required");

  let result: AnswerResult | "failed" = "failed";
  try {
    const answer =
      what === "refund" && UUID.test(target)
        ? { do: "refund" as const, ref: get("type") === "pack" ? { orderId: target } : { subscriptionId: target }, expectedRefund: Number(get("refund")) }
        : what === "end" ? { do: "end" as const } : what === "close" ? { do: "close" as const } : null;
    if (answer) result = await answerRequest({ requestId: id, adminId: admin.id, note, siteOrigin: await requestOrigin(), answer });
  } catch (error) {
    console.error("[admin] cancellation answer failed", error);
  }
  go(result === "done" && what === "close" ? "closed" : result);
}
