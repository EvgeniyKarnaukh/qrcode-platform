import "server-only";
import { serviceSupabase } from "@/modules/core/server";

export interface WaitlistRow {
  id: string;
  email: string;
  plan: string;
  period: string | null;
  company: string | null;
  source: string | null;
  notifiedAt: string | null;
  createdAt: string;
}

/**
 * Read-only view of `waitlist_signups` (owned by the marketing module, PR #7).
 * Moves behind marketing's public API once that module is on main.
 */
export async function listWaitlist(input: { search?: string; plan?: string; limit?: number; offset?: number }) {
  const limit = Math.min(Math.max(input.limit ?? 100, 1), 500);
  const offset = Math.max(input.offset ?? 0, 0);
  let q = serviceSupabase()
    .from("waitlist_signups")
    .select("id, email, plan, period, company, source, notified_at, created_at", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);
  if (input.plan) q = q.eq("plan", input.plan);
  const search = input.search?.trim().replace(/[%,()*]/g, " ").trim();
  if (search) q = q.or(`email.ilike.%${search}%,company.ilike.%${search}%`);
  const { data, error, count } = await q;
  // The table arrives with PR #7; until then the page shows an empty list instead of failing.
  if (error) return { rows: [] as WaitlistRow[], total: 0, missing: true };
  return {
    missing: false,
    total: count ?? 0,
    rows: (data ?? []).map((r) => ({
      id: r.id,
      email: r.email,
      plan: r.plan,
      period: r.period,
      company: r.company,
      source: r.source,
      notifiedAt: r.notified_at,
      createdAt: r.created_at,
    })),
  };
}
