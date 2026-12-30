export { requestEvent, type DeliveryResult, type RequestEventData } from "./domain/delivery.ts";
export type ConnectionSummary = { id: string; name: string; status: "on" | "paused" | "broken"; last_ok_at: string | null };
