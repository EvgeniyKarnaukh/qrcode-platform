/** notifications (server only): sending email through Resend, PNG pictures for emails. */
export type { EmailAttachment, OutgoingEmail, SendResult } from "./server/send.ts";
export { isEmailConfigured, sendEmail } from "./server/send.ts";
export { encodeMonochromePng } from "./server/png.ts";
