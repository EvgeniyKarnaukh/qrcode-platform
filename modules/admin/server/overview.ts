import "server-only";
import { listUsersForAdmin } from "@/modules/auth/server";
import { paidOrderTotals } from "@/modules/billing/server";
import { countCodesByStatus } from "@/modules/codes/server";
import { countOpenReports, isLinkCheckConfigured, listReports } from "@/modules/safety/server";
import { listWaitlist } from "./waitlist.ts";

/** Numbers for the admin home: safety first, then sales. */
export async function getOverview(now: Date = new Date()) {
  const dayStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const [reports, codes, today, month, users, waitlist, firstReport] = await Promise.all([
    countOpenReports(now),
    countCodesByStatus(),
    paidOrderTotals(dayStart),
    paidOrderTotals(monthStart),
    listUsersForAdmin({ limit: 1 }),
    listWaitlist({ limit: 1 }),
    listReports({ status: "open", limit: 1 }),
  ]);
  return {
    reports,
    nearestDeadline: firstReport[0]?.dueAt ?? null,
    codes,
    ordersToday: today,
    ordersMonth: month,
    userCount: users.total,
    waitlistCount: waitlist.total,
    linkCheckConfigured: isLinkCheckConfigured(),
  };
}
