/** notifications (server only): transactional email through Resend. */
export type { Email, SendResult } from "./server/email.ts";
export { escapeHtml, isEmailConfigured, sendEmail } from "./server/email.ts";
