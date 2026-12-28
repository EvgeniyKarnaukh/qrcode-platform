import "server-only";
import { serviceSupabase } from "@/modules/core/server";

export interface ReviewCandidate {
  reference: string;
  email: string;
  name: string | null;
}

/** Customers whose first live payment of the period may be asked about, one row per email (ADR 0017). */
export async function reviewCandidates(from: string, to: string): Promise<ReviewCandidate[]> {
  const { data, error } = await serviceSupabase().rpc("billing_review_candidates", { p_from: from, p_to: to });
  if (error) throw new Error(`load review candidates failed: ${error.message}`);
  return ((data ?? []) as ReviewCandidate[]).map(({ reference, email, name }) => ({ reference, email, name }));
}
