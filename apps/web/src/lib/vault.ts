import {
  firestoreInstance,
  isFirebaseConfigured,
} from "./firebase";
import {
  doc,
  getDoc,
  setDoc,
  type Firestore,
} from "firebase/firestore";

export interface DetailedLifeDossier {
  careerAndFinance: string;
  loveAndMarriage: string;
  dosAndDonts: {
    toDo: string[];
    whatNotToDo: string[];
  };
  auspiciousTiming: {
    bestDays: string[];
    bestDates: string[];
    favorableYears: string[];
  };
  positivesAndNegatives: {
    coreStrengths: string[];
    potentialVulnerabilities: string[];
  };
  generatedAt?: string;
}

export interface VaultProfile {
  id: string;
  label: string;
  fullName: string;
  dob: string;
  partnerName?: string;
  partnerDob?: string;
  compatibilityScore?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  isPrivate: true;
  aiDossier?: DetailedLifeDossier;
}

export interface VaultExportPayload {
  schemaVersion: 1;
  app: "divitech-jyotish-platform";
  exportedAt: string;
  profiles: VaultProfile[];
}

export const VAULT_STORAGE_KEY = "divitech_jyotish_vault_v1";

function isValidIsoDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function sanitizeProfile(raw: unknown): VaultProfile | null {
  if (typeof raw !== "object" || raw === null) return null;
  const obj = raw as Record<string, unknown>;
  const id = typeof obj.id === "string" && obj.id.trim() ? obj.id.trim() : null;
  const label = typeof obj.label === "string" && obj.label.trim() ? obj.label.trim().slice(0, 80) : null;
  const fullName = typeof obj.fullName === "string" ? obj.fullName.trim().slice(0, 160) : "";
  const dob = typeof obj.dob === "string" && isValidIsoDate(obj.dob.trim()) ? obj.dob.trim() : null;

  if (!id || !label || !dob) return null;

  const aiDossier =
    typeof obj.aiDossier === "object" && obj.aiDossier !== null
      ? (obj.aiDossier as DetailedLifeDossier)
      : undefined;

  const now = new Date().toISOString();
  return {
    id,
    label,
    fullName,
    dob,
    partnerName: typeof obj.partnerName === "string" ? obj.partnerName.trim().slice(0, 160) : undefined,
    partnerDob: typeof obj.partnerDob === "string" && isValidIsoDate(obj.partnerDob.trim()) ? obj.partnerDob.trim() : undefined,
    compatibilityScore: typeof obj.compatibilityScore === "number" ? obj.compatibilityScore : undefined,
    notes: typeof obj.notes === "string" ? obj.notes.trim() : undefined,
    createdAt: typeof obj.createdAt === "string" ? obj.createdAt : now,
    updatedAt: typeof obj.updatedAt === "string" ? obj.updatedAt : now,
    isPrivate: true,
    aiDossier,
  };
}

export async function fetchUserVault(uid: string): Promise<VaultProfile[]> {
  // Try local user-scoped storage first for instant offline fallback
  let localFallback: VaultProfile[] = [];
  if (typeof window !== "undefined") {
    try {
      const raw = window.localStorage.getItem(`${VAULT_STORAGE_KEY}_${uid}`);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        const list = Array.isArray(parsed) ? parsed : (parsed as { profiles?: unknown[] })?.profiles || [];
        localFallback = list.map(sanitizeProfile).filter((item): item is VaultProfile => item !== null);
      }
    } catch {}
  }

  if (!isFirebaseConfigured || !firestoreInstance) {
    return localFallback;
  }

  try {
    // 1. First check users collection doc which is always accessible
    const userDocRef = doc(firestoreInstance, "users", uid);
    const userSnap = await getDoc(userDocRef);
    if (userSnap.exists()) {
      const userData = userSnap.data();
      if (Array.isArray(userData.vaultProfiles) && userData.vaultProfiles.length > 0) {
        const userSanitized = userData.vaultProfiles.map(sanitizeProfile).filter((item): item is VaultProfile => item !== null);
        if (userSanitized.length > 0) {
          if (typeof window !== "undefined") {
            window.localStorage.setItem(`${VAULT_STORAGE_KEY}_${uid}`, JSON.stringify({ profiles: userSanitized }));
          }
          return userSanitized;
        }
      }
    }

    // 2. Fallback to /vaults/{uid} collection
    const vaultRef = doc(firestoreInstance, "vaults", uid);
    const snap = await getDoc(vaultRef);
    if (snap.exists()) {
      const data = snap.data();
      const profiles = Array.isArray(data.profiles) ? data.profiles : [];
      const sanitized = profiles.map(sanitizeProfile).filter((item): item is VaultProfile => item !== null);
      if (sanitized.length > 0) {
        if (typeof window !== "undefined") {
          window.localStorage.setItem(`${VAULT_STORAGE_KEY}_${uid}`, JSON.stringify({ profiles: sanitized }));
        }
        return sanitized;
      }
    }

    return localFallback;
  } catch (err) {
    console.error("Error fetching Firestore vault:", err);
    return localFallback;
  }
}

export async function saveUserVault(uid: string, profiles: VaultProfile[]): Promise<void> {
  // Always mirror to user-scoped local storage so page refresh is instantaneous and resilient
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(`${VAULT_STORAGE_KEY}_${uid}`, JSON.stringify({ profiles }));
    } catch {}
  }

  if (!isFirebaseConfigured || !firestoreInstance) {
    return;
  }

  try {
    // Firestore throws error if objects contain undefined fields. Sanitize through JSON roundtrip.
    const cleanProfiles = JSON.parse(JSON.stringify(profiles));

    // 1. Save directly into the user doc under 'vaultProfiles' so it immediately shows up in /users/{uid}
    const userDocRef = doc(firestoreInstance, "users", uid);
    await setDoc(
      userDocRef,
      {
        vaultProfiles: cleanProfiles,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );

    // 2. Also save to /vaults/{uid} collection if allowed by rules
    try {
      const vaultRef = doc(firestoreInstance, "vaults", uid);
      await setDoc(
        vaultRef,
        {
          uid,
          profiles: cleanProfiles,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
    } catch (vaultErr) {
      console.warn("Saving to /vaults/{uid} failed (likely Firestore rules pending publish):", vaultErr);
    }
  } catch (err) {
    console.error("Error saving Firestore vault:", err);
  }
}

export function clearLegacyLocalStorageVault(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(VAULT_STORAGE_KEY);
  } catch {}
}

export function createProfileId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `prof-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function exportVaultJson(profiles: VaultProfile[]): string {
  const payload: VaultExportPayload = {
    schemaVersion: 1,
    app: "divitech-jyotish-platform",
    exportedAt: new Date().toISOString(),
    profiles,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseImportedVaultJson(jsonText: string): VaultProfile[] {
  const parsed = JSON.parse(jsonText) as unknown;
  const rawList = Array.isArray(parsed)
    ? parsed
    : typeof parsed === "object" &&
        parsed !== null &&
        Array.isArray((parsed as { profiles?: unknown }).profiles)
      ? (parsed as { profiles: unknown[] }).profiles
      : null;

  if (!rawList) {
    throw new Error("Invalid vault JSON structure.");
  }

  const valid = rawList
    .map(sanitizeProfile)
    .filter((item): item is VaultProfile => item !== null);

  if (valid.length === 0 && rawList.length > 0) {
    throw new Error("No valid profiles found in imported file.");
  }

  return valid;
}

export function mergeVaultProfiles(
  existing: VaultProfile[],
  incoming: VaultProfile[]
): VaultProfile[] {
  const byId = new Map<string, VaultProfile>();
  for (const item of existing) byId.set(item.id, item);
  for (const item of incoming) byId.set(item.id, item);
  return Array.from(byId.values()).sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt)
  );
}
