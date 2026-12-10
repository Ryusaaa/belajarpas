import { questions, type Style } from "@/lib/quiz";

export type Step = "quiz" | "form" | "result";
export type Progress = { answers: Style[]; index: number; step: Step };

export const STYLES: Style[] = ["visual", "auditori", "kinestetik"];
export const TOTAL = questions.length;

export const isStyle = (v: unknown): v is Style =>
  typeof v === "string" && (STYLES as string[]).includes(v);

/**
 * Rebuilds quiz progress from the saved sessionStorage payload and the URL query.
 * `?a1=<style>` pre-answers question 1 (used by the landing-page preview).
 * Always returns a consistent state: answers are contiguous, index points at
 * an answered question or the first unanswered one, and "form" requires all answers.
 */
export function restoreProgress(saved: string | null, search: string): Progress & { fromLink: boolean } {
  let answers: Style[] = [];
  let index = 0;
  let step: Step = "quiz";

  try {
    const d = JSON.parse(saved || "null");
    if (d && Array.isArray(d.answers)) {
      const list: Style[] = [];
      for (const a of d.answers) {
        if (!isStyle(a)) break; // keep answers contiguous
        list.push(a);
      }
      answers = list.slice(0, TOTAL);
      index = Number.isInteger(d.index) ? d.index : answers.length;
      step = d.step === "form" ? "form" : "quiz";
    }
  } catch {}

  const a1 = new URLSearchParams(search).get("a1");
  const fromLink = isStyle(a1) && answers.length === 0;
  if (isStyle(a1)) {
    answers = [a1, ...answers.slice(1)];
    if (answers.length === 1) index = 1;
    step = "quiz";
  }

  index = Math.max(0, Math.min(index, answers.length, TOTAL - 1));
  if (step === "form" && answers.length < TOTAL) step = "quiz";

  return { answers, index, step, fromLink };
}
