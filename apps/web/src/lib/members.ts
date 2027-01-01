export type MemberRelation =
  | "self"
  | "spouse"
  | "mother"
  | "father"
  | "daughter"
  | "son"
  | "sister"
  | "brother"
  | "friend"
  | "colleague"
  | "business_partner"
  | "acquaintance"
  | "other";

export interface MemberProfile {
  id: string;
  userId?: string;
  fullName: string;
  dob: string; // YYYY-MM-DD
  relation: MemberRelation;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export const RELATION_LABELS: Record<MemberRelation, string> = {
  self: "Self (Primary)",
  spouse: "Spouse / Partner",
  mother: "Mother",
  father: "Father",
  daughter: "Daughter",
  son: "Son",
  sister: "Sister",
  brother: "Brother",
  friend: "Friend",
  colleague: "Colleague",
  business_partner: "Business Partner",
  acquaintance: "Acquaintance",
  other: "Other",
};

const VAULT_STORAGE_PREFIX = "divitech_members_";

export function loadUserMembers(userId?: string): MemberProfile[] {
  if (typeof window === "undefined") return [];
  const key = `${VAULT_STORAGE_PREFIX}${userId ?? "guest"}`;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      // Default initial member for quick setup
      const initial: MemberProfile[] = [
        {
          id: "mem_self_default",
          userId,
          fullName: "Aarav Kapoor",
          dob: "1994-08-29",
          relation: "self",
          notes: "Primary account profile",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];
      localStorage.setItem(key, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveUserMembers(members: MemberProfile[], userId?: string): void {
  if (typeof window === "undefined") return;
  const key = `${VAULT_STORAGE_PREFIX}${userId ?? "guest"}`;
  localStorage.setItem(key, JSON.stringify(members));
}
