"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import {
  authInstance,
  firestoreInstance,
  isFirebaseConfigured,
  SUPER_ADMIN_EMAIL,
  DEFAULT_DYNAMIC_CONFIG,
  getStoredSystemConfig,
  saveStoredSystemConfig,
  getMockAllUsers,
  saveMockAllUsers,
  type UserAccountProfile,
  type SystemDynamicConfig,
} from "./firebase";
import {
  GoogleAuthProvider,
  signInWithPopup,
  signOut as fbSignOut,
  onAuthStateChanged,
  type User,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";

interface AuthContextType {
  user: UserAccountProfile | null;
  loading: boolean;
  isSuperAdmin: boolean;
  systemConfig: SystemDynamicConfig;
  updateSystemConfig: (cfg: Partial<SystemDynamicConfig>) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInAsMockAdmin: () => void;
  signInAsMockUser: () => void;
  signOut: () => Promise<void>;
  incrementUsage: () => Promise<boolean>; // returns false if quota exceeded
  remainingQuota: number;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserAccountProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [systemConfig, setSystemConfig] = useState<SystemDynamicConfig>(DEFAULT_DYNAMIC_CONFIG);

  useEffect(() => {
    // Load dynamic config
    setSystemConfig(getStoredSystemConfig());

    if (isFirebaseConfigured && authInstance) {
      const unsubscribe = onAuthStateChanged(authInstance, async (fbUser) => {
        if (fbUser && fbUser.email) {
          await syncFirebaseUser(fbUser);
        } else {
          setUser(null);
          setLoading(false);
        }
      });
      return () => unsubscribe();
    } else {
      // Mock mode: restore from local storage if present
      const raw = typeof window !== "undefined" ? localStorage.getItem("divitech_mock_user") : null;
      if (raw) {
        try {
          setUser(JSON.parse(raw));
        } catch {
          setUser(null);
        }
      }
      setLoading(false);
    }
  }, []);

  async function syncFirebaseUser(fbUser: User) {
    if (!firestoreInstance || !fbUser.email) return;
    try {
      const userRef = doc(firestoreInstance, "users", fbUser.uid);
      const snap = await getDoc(userRef);
      const isSuper = fbUser.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();

      if (snap.exists()) {
        const data = snap.data() as UserAccountProfile;
        const updated: UserAccountProfile = {
          ...data,
          tier: isSuper ? "admin" : data.tier,
          displayName: fbUser.displayName ?? data.displayName,
          photoURL: fbUser.photoURL ?? data.photoURL,
        };
        setUser(updated);
      } else {
        const now = new Date().toISOString();
        const initial: UserAccountProfile = {
          uid: fbUser.uid,
          email: fbUser.email,
          displayName: fbUser.displayName ?? fbUser.email.split("@")[0] ?? "Member",
          photoURL: fbUser.photoURL ?? undefined,
          tier: isSuper ? "admin" : "free",
          usageCount: 0,
          createdAt: now,
          updatedAt: now,
        };
        await setDoc(userRef, initial);
        setUser(initial);
      }
    } catch (err) {
      console.error("Error syncing Firebase user profile:", err);
    } finally {
      setLoading(false);
    }
  }

  const isSuperAdmin = Boolean(
    user && user.email.toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()
  );

  const effectiveLimit =
    user?.tier === "admin"
      ? 99999
      : user?.tier === "premium"
      ? systemConfig.premiumTierLimit
      : systemConfig.freeTierLimit;

  const remainingQuota = user ? Math.max(0, effectiveLimit - user.usageCount) : 0;

  async function signInWithGoogle() {
    if (isFirebaseConfigured && authInstance) {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(authInstance, provider);
    } else {
      // Prompt user or sign in as demo user
      signInAsMockUser();
    }
  }

  function signInAsMockAdmin() {
    const adminUser: UserAccountProfile = {
      uid: "super_admin_dipankar",
      email: SUPER_ADMIN_EMAIL,
      displayName: "Dipankar (Super Admin)",
      tier: "admin",
      usageCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setUser(adminUser);
    localStorage.setItem("divitech_mock_user", JSON.stringify(adminUser));
  }

  function signInAsMockUser() {
    const demoUser: UserAccountProfile = {
      uid: "usr_" + Math.random().toString(36).slice(2, 8),
      email: "guest@divitech.in",
      displayName: "Demo Member",
      tier: "free",
      usageCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setUser(demoUser);
    localStorage.setItem("divitech_mock_user", JSON.stringify(demoUser));

    // Register in mock table
    const all = getMockAllUsers();
    if (!all.some((u) => u.uid === demoUser.uid)) {
      saveMockAllUsers([...all, demoUser]);
    }
  }

  async function signOut() {
    if (isFirebaseConfigured && authInstance) {
      await fbSignOut(authInstance);
    }
    setUser(null);
    localStorage.removeItem("divitech_mock_user");
  }

  async function updateSystemConfig(cfg: Partial<SystemDynamicConfig>) {
    const next: SystemDynamicConfig = {
      ...systemConfig,
      ...cfg,
      updatedAt: new Date().toISOString(),
      updatedBy: user?.email ?? SUPER_ADMIN_EMAIL,
    };
    setSystemConfig(next);
    saveStoredSystemConfig(next);

    if (isFirebaseConfigured && firestoreInstance) {
      try {
        const configRef = doc(firestoreInstance, "system", "dynamic_config");
        await setDoc(configRef, next, { merge: true });
      } catch (e) {
        console.warn("Could not save config to Firestore:", e);
      }
    }
  }

  async function incrementUsage(): Promise<boolean> {
    if (!user) return false;
    if (user.tier !== "admin" && user.usageCount >= effectiveLimit) {
      return false; // Quota reached
    }

    const nextCount = user.usageCount + 1;
    const updatedUser: UserAccountProfile = {
      ...user,
      usageCount: nextCount,
      updatedAt: new Date().toISOString(),
    };

    setUser(updatedUser);

    if (isFirebaseConfigured && firestoreInstance) {
      try {
        const userRef = doc(firestoreInstance, "users", user.uid);
        await setDoc(userRef, { usageCount: nextCount }, { merge: true });
      } catch (err) {
        console.warn("Could not update usage on Firestore:", err);
      }
    } else {
      localStorage.setItem("divitech_mock_user", JSON.stringify(updatedUser));
      const all = getMockAllUsers().map((u) => (u.uid === user.uid ? updatedUser : u));
      saveMockAllUsers(all);
    }

    return true;
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isSuperAdmin,
        systemConfig,
        updateSystemConfig,
        signInWithGoogle,
        signInAsMockAdmin,
        signInAsMockUser,
        signOut,
        incrementUsage,
        remainingQuota,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
