export const retryMinutes = [10, 60, 360, 1440] as const;
export type DeliveryResult = "sent" | "retry" | "broken";
export const deliveryResult = (status: number): DeliveryResult => status >= 200 && status < 300 ? "sent" : status === 401 ? "broken" : "retry";
export function nextAttempt(attempt: number, now: Date) {
  return attempt >= 5 ? null : new Date(now.getTime() + retryMinutes[Math.max(0, attempt - 1)] * 60000).toISOString();
}
export type RequestEventData = {
  id: string; created_at: string; page_name: string; code_name: string; slug: string | null;
  name: string; contact: string; contact_kind: "email" | "phone"; message: string; preferred_date: string | null;
};
export function requestEvent(r: RequestEventData) {
  return { id: "evt_" + r.id, object: "event", type: "request.created", created: r.created_at,
    data: { request_id: r.id, page: r.page_name, code: { slug: r.slug, name: r.code_name }, name: r.name,
      contact: r.contact, contact_kind: r.contact_kind, email: r.contact_kind === "email" ? r.contact : null,
      phone: r.contact_kind === "phone" ? r.contact : null, message: r.message, preferred_date: r.preferred_date } };
}
