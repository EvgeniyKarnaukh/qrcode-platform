import "server-only";
import { getCurrentAdmin } from "@/modules/auth/server";

/** Server Actions re-check the admin on every call; a page check alone is not enough. */
export async function requireAdminAction() {
  const admin = await getCurrentAdmin();
  if (!admin) throw new Error("Not allowed");
  return admin;
}
