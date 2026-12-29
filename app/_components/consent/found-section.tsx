import { foundAnswer } from "@/modules/billing/server";
import { getMessages } from "@/modules/i18n/server";
import foundMessages from "@/messages/found";
import { FoundQuestion } from "./found-question";

/** A separate Suspense boundary means an unavailable measurement system never
 * delays the purchased code, pack or plan being shown to its owner. */
export async function FoundSection({ sessionId }: { sessionId: string }) {
  const [t, answer] = await Promise.all([getMessages(foundMessages), foundAnswer(sessionId)]);
  return answer === undefined ? null : <FoundQuestion sessionId={sessionId} t={t} answered={answer !== null} />;
}
