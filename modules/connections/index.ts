export { requestEvent, type DeliveryResult, type RequestEventData } from "./domain/delivery.ts";
export type ConnectionSummary = { id: string; service: string; name: string; status: "on" | "paused" | "broken"; last_ok_at: string | null };
export {crmServices,crmNames,isCrmService,isOAuthService,crmTestName,type CrmService,type CrmReason} from "./domain/crm.ts";
export * from "./domain/calendar.ts";
export * from "./domain/slots.ts";
