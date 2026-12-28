"use server";

import { saveFoundAnswer } from "@/modules/billing/server";

export async function answerFound(sessionId: string, answer: string) {
  return saveFoundAnswer(sessionId, answer);
}
