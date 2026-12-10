import { describe, expect, it } from "vitest";
import { emailSuggestion, validate } from "@/lib/form";

describe("validate", () => {
  it("requires a name of at least 2 non-space characters", () => {
    expect(validate("name", "")).toBeDefined();
    expect(validate("name", " a ")).toBeDefined();
    expect(validate("name", "Al")).toBeUndefined();
  });

  it("distinguishes empty vs malformed email", () => {
    expect(validate("email", "")).toBe("Email belum diisi.");
    expect(validate("email", "   ")).toBe("Email belum diisi.");
    expect(validate("email", "nama@gmail")).toMatch(/Format email/);
    expect(validate("email", "nama@gmail.com")).toBeUndefined();
  });
});

describe("emailSuggestion", () => {
  it.each([
    ["budi@gmial.com", "budi@gmail.com"],
    ["Budi@GMAI.com", "budi@gmail.com"],
    ["sari@yaho.com", "sari@yahoo.com"],
    ["x@hotmial.com", "x@hotmail.com"],
  ])("suggests a fix for %s", (input, expected) => {
    expect(emailSuggestion(input)).toBe(expected);
  });

  it.each(["budi@gmail.com", "budi", "@gmial.com", "budi@", "a@b@gmial.com", ""])("returns null for %j", (v) => {
    expect(emailSuggestion(v)).toBeNull();
  });
});
