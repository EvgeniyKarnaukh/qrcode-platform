import "server-only";
import { alertOps } from "@/modules/core/server";
import { publishLinkHost } from "@/modules/redirect/server";
import { createCustomHostname, domainAnswers, hasCname } from "./cloudflare.ts";
import { customDomainsEnabled, targetFor } from "./config.ts";
import { sendDomainBrokenEmail } from "./emails.ts";
import { DOMAIN_COLUMNS, domainsTable, type DomainRow } from "./store.ts";

/** Moves one domain as far as it can go now: DNS record → certificate → answering. */
export async function advanceDomain(row: DomainRow): Promise<"moved" | "waiting" | "taken"> {
  let { status } = row;
  const checked_at = new Date().toISOString();

  if (status === "waiting_dns") {
    if ((await hasCname(row.hostname, targetFor(row.token))) !== true) {
      await domainsTable().update({ checked_at }).eq("id", row.id);
      return "waiting";
    }
    // Claim the name first: the unique index lets only one account pass here.
    const { data, error } = await domainsTable()
      .update({ status: "issuing", checked_at })
      .eq("id", row.id)
      .eq("status", "waiting_dns")
      .select("id")
      .maybeSingle();
    if (error?.code === "23505") return "taken";
    if (error) throw new Error(`claim domain failed: ${error.message}`);
    if (!data) return "waiting"; // another check is already on it
    status = "issuing";
  }

  if (status === "issuing") {
    if (!row.cf_hostname_id) {
      const id = await createCustomHostname(row.hostname);
      const { error } = await domainsTable().update({ cf_hostname_id: id }).eq("id", row.id);
      if (error) throw new Error(`store custom hostname failed: ${error.message}`);
    }
    if (!(await domainAnswers(row.hostname))) {
      await domainsTable().update({ checked_at }).eq("id", row.id);
      return row.status === status ? "waiting" : "moved";
    }
    // If KV is not written now, the Worker asks the app, which writes it on the first scan.
    await publishLinkHost(row.hostname, row.account_id);
    const { error } = await domainsTable()
      .update({ status: "active", broken: false, checked_at, activated_at: checked_at })
      .eq("id", row.id);
    if (error) throw new Error(`activate domain failed: ${error.message}`);
    return "moved";
  }
  return "waiting";
}

/** Every 10 minutes: domains being connected move on without the customer pressing anything. */
export async function advanceDomains(): Promise<void> {
  if (!customDomainsEnabled()) return;
  const since = new Date(Date.now() - 14 * 86_400_000).toISOString();
  const { data, error } = await domainsTable()
    .select(DOMAIN_COLUMNS)
    .neq("status", "active")
    .gte("created_at", since)
    .order("checked_at", { ascending: true, nullsFirst: true })
    .limit(20)
    .returns<DomainRow[]>();
  if (error) throw new Error(`read domains failed: ${error.message}`);
  for (const row of data ?? []) {
    try {
      await advanceDomain(row);
    } catch (problem) {
      console.error(`[domains] ${row.hostname}: check failed`, problem);
    }
  }
}

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Daily: printed codes depend on the customer keeping their record, so tell them once, by email,
 * as soon as a connected domain stops answering. Runs with the switch off too.
 */
export async function recheckActiveDomains(): Promise<void> {
  const rows: DomainRow[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await domainsTable()
      .select(DOMAIN_COLUMNS)
      .eq("status", "active")
      .order("id")
      .range(from, from + 999)
      .returns<DomainRow[]>();
    if (error) throw new Error(`read domains failed: ${error.message}`);
    rows.push(...(data ?? []));
    if ((data?.length ?? 0) < 1000) break;
  }
  const down: DomainRow[] = [];
  for (let i = 0; i < rows.length; i += 10) {
    await Promise.all(
      rows.slice(i, i + 10).map(async (row) => {
        let answers = await domainAnswers(row.hostname);
        for (let retry = 0; retry < 2 && !answers; retry++) {
          await pause(3000);
          answers = await domainAnswers(row.hostname);
        }
        if (!answers) down.push(row);
        await domainsTable().update({ broken: !answers, checked_at: new Date().toISOString() }).eq("id", row.id);
      }),
    );
  }
  const newlyDown = down.filter((row) => !row.broken);
  if (newlyDown.length === 0) return;
  // All at once is our problem, not every customer's: one alert to us, no emails to them.
  if (newlyDown.length > 3 && newlyDown.length === rows.length) {
    await domainsTable().update({ broken: false }).in("id", newlyDown.map((r) => r.id));
    await alertOps("Every customer domain stopped answering", `Checked ${rows.length}. Look at Cloudflare for SaaS on the ltqr.net zone and the */* Worker route.`);
    return;
  }
  for (const row of newlyDown) {
    try {
      await sendDomainBrokenEmail(row.account_id, row.hostname, targetFor(row.token));
    } catch (problem) {
      console.error(`[domains] ${row.hostname}: email failed`, problem);
    }
  }
  await alertOps("Customer domain stopped answering", `Not answering: ${newlyDown.map((r) => r.hostname).join(", ")}. The owners were emailed.`);
}
