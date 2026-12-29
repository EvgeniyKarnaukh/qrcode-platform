import { CONSENT_COOKIE } from "@/modules/consent";

/** Show the question before first paint, only if there is no valid v2 answer. */
export const cookieQuestionScript = `(function(d,r){try{var v=JSON.parse(decodeURIComponent((d.cookie.match(/(?:^|; )${CONSENT_COOKIE}=([^;]+)/)||[])[1]));if(v&&v.version===2&&typeof v.analytics==="boolean"&&typeof v.advertising==="boolean")return}catch{}r.dataset.cookies="ask";d.addEventListener("click",function(e){var b=e.target.closest&&e.target.closest("[data-cookie-answer]");if(b)r.dataset.cookieAnswer=b.dataset.cookieAnswer},true)})(document,document.documentElement)`;
