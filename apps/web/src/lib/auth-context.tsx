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
    // 1. Initial cached / stored config
    const cachedConfig = getStoredSystemConfig();
    setSystemConfig(cachedConfig);

    // 2. Fetch live system dynamic config from Firestore if configured
    if (isFirebaseConfigured && firestoreInstance) {
      const configRef = doc(firestoreInstance, "system", "dynamic_config");
      getDoc(configRef)
        .then((snap) => {
          if (snap.exists()) {
            const data = snap.data() as Partial<SystemDynamicConfig>;
            const merged: SystemDynamicConfig = {
              ...DEFAULT_DYNAMIC_CONFIG,
              ...data,
            };
            setSystemConfig(merged);
            saveStoredSystemConfig(merged);
          }
        })
        .catch((err) => {
          console.warn("Could not load dynamic system config from Firestore:", err);
        });
    }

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
        if (data.isBanned && !isSuper) {
          alert(`Your account has been suspended: ${data.banReason || "Violation of platform policies."}`);
          await fbSignOut(authInstance!);
          setUser(null);
          return;
        }

        // Check if premium subscription has expired
        let currentTier = data.tier;
        if (data.tier === "premium" && data.premiumEndDate) {
          const nowMs = Date.now();
          const endMs = new Date(data.premiumEndDate).getTime();
          if (nowMs > endMs) {
            currentTier = "free";
          }
        }

        const updated: UserAccountProfile = {
          ...data,
          tier: isSuper ? "admin" : currentTier,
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

  const remainingQuota = user
    ? Math.max(0, effectiveLimit - user.usageCount)
    : systemConfig.freeTierLimit;

  async function signInWithGoogle() {
    if (!isFirebaseConfigured || !authInstance) {
      alert(
        "Firebase is not connected yet! Please provide your Firebase Web App credentials (API Key, Project ID, etc.) in your environment variables."
      );
      return;
    }
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    try {
      await signInWithPopup(authInstance, provider);
    } catch (err: unknown) {
      console.error("Google Sign-In error:", err);
      const msg = err instanceof Error ? err.message : String(err);
      alert(`Google Sign-In failed: ${msg}`);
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
