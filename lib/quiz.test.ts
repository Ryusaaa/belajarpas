import { describe, expect, it } from "vitest";
import { computeResult, isValidEmail, questions, styleInfo, type Style } from "@/lib/quiz";

describe("questions data", () => {
  it("has 8 questions, each with one option per style", () => {
    expect(questions).toHaveLength(8);
    for (const q of questions) {
      expect(q.options.map((o) => o.style).sort()).toEqual(["auditori", "kinestetik", "visual"]);
    }
  });

  it("has unique ids", () => {
    expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length);
  });

  it("has 3 tips for every style", () => {
    for (const info of Object.values(styleInfo)) expect(info.tips).toHaveLength(3);
  });
});

describe("computeResult", () => {
  it("picks the style with the highest score", () => {
    const a: Style[] = ["visual", "visual", "visual", "auditori", "kinestetik", "visual", "auditori", "visual"];
    const r = computeResult(a);
    expect(r.score).toEqual({ visual: 5, auditori: 2, kinestetik: 1 });
    expect(r.primary).toBe("visual");
    expect(r.secondary).toBe("auditori");
  });

  it("breaks ties using the most recent answer", () => {
    const r = computeResult(["visual", "auditori", "visual", "auditori"]);
    expect(r.primary).toBe("auditori");
    expect(r.secondary).toBe("visual");
  });

  it("returns null secondary when only one style was chosen", () => {
    const r = computeResult(Array(8).fill("kinestetik"));
    expect(r.primary).toBe("kinestetik");
    expect(r.secondary).toBeNull();
  });

  it("scores always sum to the number of answers", () => {
    const a: Style[] = ["visual", "auditori", "kinestetik", "visual", "auditori", "kinestetik", "visual", "visual"];
    const r = computeResult(a);
    expect(r.score.visual + r.score.auditori + r.score.kinestetik).toBe(a.length);
  });
});

describe("isValidEmail", () => {
  it.each(["a@b.co", "nama@gmail.com", "  spasi@domain.id  ", "x.y+z@sub.domain.org"])("accepts %s", (v) => {
    expect(isValidEmail(v)).toBe(true);
  });

  it.each(["", "nama", "nama@", "@gmail.com", "nama@gmail", "nama@gmail.c", "na ma@gmail.com"])("rejects %j", (v) => {
    expect(isValidEmail(v)).toBe(false);
  });
});
