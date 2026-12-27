import { CONSENT_COOKIE } from "@/modules/consent";

/**
 * Runs before the first paint, so the cookie question appears together with the page instead of
 * after all scripts have loaded. It only shows the question: nothing is measured before an answer.
 * An answer given before React is ready is kept on <html> and saved by ConsentPanel.
 * Without JavaScript the question stays hidden, because nothing could save the answer.
 */
export const cookieQuestionScript = `(function(d,r){if(("; "+d.cookie).indexOf("; ${CONSENT_COOKIE}=")>=0)return;r.dataset.cookies="ask";d.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-cookie-answer]");if(b)r.dataset.cookieAnswer=b.dataset.cookieAnswer},true)})(document,document.documentElement)`;
