import { isValidEmail } from "@/lib/quiz";

export type Field = "name" | "email";

const DOMAIN_FIXES: Record<string, string> = {
  "gmial.com": "gmail.com", "gmai.com": "gmail.com", "gamil.com": "gmail.com", "gmail.co": "gmail.com",
  "gmail.con": "gmail.com", "gmil.com": "gmail.com", "yaho.com": "yahoo.com", "yahoo.co": "yahoo.com",
  "yahoo.con": "yahoo.com", "hotmial.com": "hotmail.com", "outlok.com": "outlook.com",
};

/** Returns a corrected address for common domain typos, or null. */
export function emailSuggestion(v: string): string | null {
  const parts = v.trim().toLowerCase().split("@");
  if (parts.length !== 2) return null;
  const [user, domain] = parts;
  if (!user || !domain) return null;
  const fix = DOMAIN_FIXES[domain];
  return fix ? `${user}@${fix}` : null;
}

/** Returns an error message, or undefined when the value is valid. */
export function validate(field: Field, value: string): string | undefined {
  if (field === "name") return value.trim().length < 2 ? "Isi nama minimal 2 huruf." : undefined;
  if (!value.trim()) return "Email belum diisi.";
  return isValidEmail(value) ? undefined : "Format email belum benar, contoh: nama@gmail.com";
}
