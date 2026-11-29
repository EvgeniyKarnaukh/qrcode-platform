import type { DestinationIssue } from "@/modules/codes";

const URL_MESSAGES: Record<DestinationIssue, string> = {
  empty: "Enter the link your code should open.",
  "too-long": "This link is too long. Use a shorter address.",
  "control-characters": "The link has hidden characters. Paste it again or type it.",
  "not-http": "Use a web address that starts with https://",
  "incomplete-host": "Add the full address, like https://yourcafe.com",
  invalid: "This does not look like a web address. Try https://yourcafe.com",
};

export const destinationMessage = (issue: DestinationIssue) => URL_MESSAGES[issue];
