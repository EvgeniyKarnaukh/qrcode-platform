/**
 * The buyer's answer at checkout. True: may be asked once. False: they ticked "do not ask me".
 * Null: the form did not show the question, so this purchase never leads to a review email.
 */
export function reviewAskFromForm(form: FormData): boolean | null {
  if (form.get("reviewShown") !== "1") return null;
  return form.get("noReview") !== "on";
}
