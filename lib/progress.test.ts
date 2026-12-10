import { describe, expect, it } from "vitest";
import { restoreProgress } from "@/lib/progress";

const save = (v: unknown) => JSON.stringify(v);

describe("restoreProgress", () => {
  it("starts fresh with nothing saved", () => {
    expect(restoreProgress(null, "")).toEqual({ answers: [], index: 0, step: "quiz", fromLink: false });
  });

  it("restores saved answers and position", () => {
    const p = restoreProgress(save({ answers: ["visual", "auditori"], index: 2, step: "quiz" }), "");
    expect(p).toMatchObject({ answers: ["visual", "auditori"], index: 2, step: "quiz" });
  });

  it("ignores corrupted JSON", () => {
    expect(restoreProgress("{not json", "").answers).toEqual([]);
  });

  it("truncates at the first invalid answer to keep answers contiguous", () => {
    const p = restoreProgress(save({ answers: ["visual", "bogus", "auditori"], index: 2 }), "");
    expect(p.answers).toEqual(["visual"]);
    expect(p.index).toBe(1);
  });

  it("clamps an out-of-range index", () => {
    expect(restoreProgress(save({ answers: ["visual"], index: 99 }), "").index).toBe(1);
    expect(restoreProgress(save({ answers: ["visual"], index: -3 }), "").index).toBe(0);
  });

  it("never lets index exceed the last question", () => {
    const all = Array(8).fill("visual");
    expect(restoreProgress(save({ answers: all, index: 8, step: "quiz" }), "").index).toBe(7);
  });

  it("only allows the form step when all questions are answered", () => {
    expect(restoreProgress(save({ answers: ["visual"], index: 1, step: "form" }), "").step).toBe("quiz");
    expect(restoreProgress(save({ answers: Array(8).fill("visual"), index: 7, step: "form" }), "").step).toBe("form");
  });

  it("never restores directly into the result step", () => {
    expect(restoreProgress(save({ answers: Array(8).fill("visual"), index: 7, step: "result" }), "").step).toBe("quiz");
  });

  it("pre-answers question 1 from ?a1= and jumps to question 2", () => {
    expect(restoreProgress(null, "?a1=kinestetik")).toEqual({
      answers: ["kinestetik"],
      index: 1,
      step: "quiz",
      fromLink: true,
    });
  });

  it("ignores an invalid ?a1= value", () => {
    expect(restoreProgress(null, "?a1=hack&utm_source=ig")).toMatchObject({ answers: [], index: 0, fromLink: false });
  });

  it("?a1= overrides only the first saved answer and is not a new start", () => {
    const p = restoreProgress(save({ answers: ["visual", "auditori", "visual"], index: 3 }), "?a1=kinestetik");
    expect(p.answers).toEqual(["kinestetik", "auditori", "visual"]);
    expect(p.index).toBe(3);
    expect(p.fromLink).toBe(false);
  });
});
