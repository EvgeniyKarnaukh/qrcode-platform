export const crmServices = ["hubspot", "pipedrive", "zoho", "salesforce"] as const;
export type CrmService = typeof crmServices[number];
export type OAuthService = Exclude<CrmService, "salesforce">;
export const crmNames: Record<CrmService, string> = {hubspot:"HubSpot",pipedrive:"Pipedrive",zoho:"Zoho CRM",salesforce:"Salesforce"};
export function isCrmService(value: string): value is CrmService { return crmServices.some(s=>s===value); }
export function isOAuthService(value: string): value is OAuthService { return isCrmService(value)&&value!=="salesforce"; }
export const salesforceId = (value:string) => /^00D[a-zA-Z0-9]{12}(?:[a-zA-Z0-9]{3})?$/.test(value);
export const crmTestName = "Test from Lifetime QR Code";
export type CrmReason = "authorization" | "delivery" | "rejected";
export type CrmResult = "sent" | "retry" | "broken" | "rejected";
