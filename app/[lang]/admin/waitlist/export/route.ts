import { getCurrentAdmin } from "@/modules/auth/server";
import { listWaitlist } from "@/modules/admin/server";

/** CSV of the whole waitlist, for the launch email. Admins only; everyone else gets a 404. */
export async function GET() {
  if (!(await getCurrentAdmin())) return new Response("Not found", { status: 404 });
  const { rows } = await listWaitlist({ limit: 500 });
  const cell = (v: string | null) => {
    const s = v ?? "";
    // Leading = + - @ would run as a formula in Excel.
    const safe = /^[=+\-@]/.test(s) ? `'${s}` : s;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  const lines = [
    "email,plan,period,company,source,joined",
    ...rows.map((r) => [r.email, r.plan, r.period, r.company, r.source, r.createdAt].map(cell).join(",")),
  ];
  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="waitlist-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
