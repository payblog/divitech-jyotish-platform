import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut as fbSignOut,
  onAuthStateChanged,
  type Auth,
  type User,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  collection,
  getDocs,
  query,
  where,
  type Firestore,
} from "firebase/firestore";

export const SUPER_ADMIN_EMAIL = "dipankar@cashngifts.in";

export interface FirebaseConfig {
  apiKey?: string;
  authDomain?: string;
  projectId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
}

export interface UserAccountProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  tier: "free" | "premium" | "admin";
  usageCount: number;
  isBanned?: boolean;
  banReason?: string;
  premiumStartDate?: string;
  premiumEndDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SystemDynamicConfig {
  freeTierLimit: number;
  premiumTierLimit: number;
  updatedAt: string;
  updatedBy: string;
}

export const DEFAULT_DYNAMIC_CONFIG: SystemDynamicConfig = {
  freeTierLimit: 2,
  premiumTierLimit: 15,
  updatedAt: new Date().toISOString(),
  updatedBy: SUPER_ADMIN_EMAIL,
};

const clientConfig: FirebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Boolean(
  clientConfig.apiKey &&
  clientConfig.projectId &&
  clientConfig.apiKey !== "dummy-key"
);

let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let firestoreInstance: Firestore | null = null;

if (isFirebaseConfigured) {
  try {
    appInstance = getApps().length > 0 ? getApps()[0]! : initializeApp(clientConfig);
    authInstance = getAuth(appInstance);
    firestoreInstance = getFirestore(appInstance);
  } catch (err) {
    console.warn("Failed to initialize live Firebase, falling back to mock:", err);
  }
}

export { appInstance, authInstance, firestoreInstance };

// Local storage keys for mock/fallback mode
const MOCK_AUTH_USER_KEY = "divitech_mock_user";
const MOCK_CONFIG_KEY = "divitech_sys_config";
const MOCK_USERS_TABLE_KEY = "divitech_mock_all_users";

export function getStoredSystemConfig(): SystemDynamicConfig {
  if (typeof window === "undefined") return DEFAULT_DYNAMIC_CONFIG;
  try {
    const raw = localStorage.getItem(MOCK_CONFIG_KEY);
    if (!raw) return DEFAULT_DYNAMIC_CONFIG;
    return JSON.parse(raw) as SystemDynamicConfig;
  } catch {
    return DEFAULT_DYNAMIC_CONFIG;
  }
}

export function saveStoredSystemConfig(cfg: SystemDynamicConfig) {
  if (typeof window === "undefined") return;
  localStorage.setItem(MOCK_CONFIG_KEY, JSON.stringify(cfg));
}

export function getMockAllUsers(): UserAccountProfile[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(MOCK_USERS_TABLE_KEY);
    if (!raw) {
      const initial: UserAccountProfile[] = [
        {
          uid: "super_admin_dipankar",
          email: SUPER_ADMIN_EMAIL,
          displayName: "Dipankar (Super Admin)",
          tier: "admin",
          usageCount: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ];
      localStorage.setItem(MOCK_USERS_TABLE_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveMockAllUsers(users: UserAccountProfile[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(MOCK_USERS_TABLE_KEY, JSON.stringify(users));
}

export async function fetchAllUsersFromFirestore(): Promise<UserAccountProfile[]> {
  if (!isFirebaseConfigured || !firestoreInstance) {
    return getMockAllUsers();
  }
  try {
    const usersCol = collection(firestoreInstance, "users");
    const snap = await getDocs(usersCol);
    if (snap.empty) {
      return getMockAllUsers();
    }
    const list: UserAccountProfile[] = [];
    snap.forEach((d) => {
      const data = d.data() as UserAccountProfile;
      list.push(data);
    });
    return list;
  } catch (err) {
    console.warn("Error fetching users from Firestore:", err);
    return getMockAllUsers();
  }
}

export async function updateUserInFirestore(user: UserAccountProfile): Promise<void> {
  if (!isFirebaseConfigured || !firestoreInstance) {
    const current = getMockAllUsers().map((u) => (u.uid === user.uid ? user : u));
    saveMockAllUsers(current);
    return;
  }
  try {
    const ref = doc(firestoreInstance, "users", user.uid);
    await setDoc(ref, user, { merge: true });
  } catch (err) {
    console.warn("Error updating user in Firestore:", err);
  }
}
