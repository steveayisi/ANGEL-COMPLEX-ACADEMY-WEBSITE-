import { SCHOOL_EMAIL } from "./schoolContact";

export function createSchoolEmailDraft(subject: string, body: string): string {
  return `mailto:${SCHOOL_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
