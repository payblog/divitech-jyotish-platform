"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import {
  getMockAllUsers,
  fetchAllUsersFromFirestore,
  updateUserInFirestore,
  SUPER_ADMIN_EMAIL,
  type UserAccountProfile,
} from "@/lib/firebase";

export function SuperAdminPanel() {
  const { user, isSuperAdmin, systemConfig, updateSystemConfig } = useAuth();
  const [freeLimit, setFreeLimit] = useState<number>(systemConfig.freeTierLimit);
  const [premiumLimit, setPremiumLimit] = useState<number>(systemConfig.premiumTierLimit);
  const [usersList, setUsersList] = useState<UserAccountProfile[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    setFreeLimit(systemConfig.freeTierLimit);
    setPremiumLimit(systemConfig.premiumTierLimit);

    let cancelled = false;
    fetchAllUsersFromFirestore().then((users) => {
      if (!cancelled) {
        setUsersList(users);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [systemConfig]);

  if (!isSuperAdmin) {
    return (
      <div className="rounded-3xl border border-red-500/20 bg-red-500/5 p-8 text-center text-mist-200">
        <h2 className="text-xl font-bold text-red-400">Access Restricted</h2>
        <p className="mt-2 text-sm text-mist-400">
          This portal is strictly reserved for Super Admin ({SUPER_ADMIN_EMAIL}). Please sign in with your authorized Google SSO account.
        </p>
      </div>
    );
  }

  async function handleSaveLimits(e: React.FormEvent) {
    e.preventDefault();
    await updateSystemConfig({
      freeTierLimit: freeLimit,
      premiumTierLimit: premiumLimit,
    });
    setToast("System limits updated successfully!");
    setTimeout(() => setToast(null), 3000);
  }

  function handleToggleTier(uid: string) {
    let targetUser: UserAccountProfile | null = null;
    const updated = usersList.map((u) => {
      if (u.uid === uid && u.email.toLowerCase() !== SUPER_ADMIN_EMAIL.toLowerCase()) {
        const nextTier = u.tier === "free" ? "premium" : "free";
        const now = new Date();
        const oneYearLater = new Date();
        oneYearLater.setFullYear(now.getFullYear() + 1);

        const mod: UserAccountProfile = {
          ...u,
          tier: nextTier as "free" | "premium",
          premiumStartDate: nextTier === "premium" ? now.toISOString().slice(0, 10) : undefined,
          premiumEndDate: nextTier === "premium" ? oneYearLater.toISOString().slice(0, 10) : undefined,
        };
        targetUser = mod;
        return mod;
      }
      return u;
    });
    setUsersList(updated);
    if (targetUser) {
      updateUserInFirestore(targetUser);
    }
    setToast("User tier updated with subscription window.");
    setTimeout(() => setToast(null), 2500);
  }

  function handleSetSubscriptionDates(uid: string, start: string, end: string) {
    let targetUser: UserAccountProfile | null = null;
    const updated = usersList.map((u) => {
      if (u.uid === uid) {
        const mod: UserAccountProfile = {
          ...u,
          premiumStartDate: start,
          premiumEndDate: end,
        };
        targetUser = mod;
        return mod;
      }
      return u;
    });
    setUsersList(updated);
    if (targetUser) {
      updateUserInFirestore(targetUser);
    }
    setToast("Subscription dates saved.");
    setTimeout(() => setToast(null), 2500);
  }

  function handleToggleBan(uid: string) {
    let targetUser: UserAccountProfile | null = null;
    const updated = usersList.map((u) => {
      if (u.uid === uid && u.email.toLowerCase() !== SUPER_ADMIN_EMAIL.toLowerCase()) {
        const nextBan = !u.isBanned;
        const mod: UserAccountProfile = {
          ...u,
          isBanned: nextBan,
          banReason: nextBan ? "Account suspended by Super Admin" : undefined,
        };
        targetUser = mod;
        return mod;
      }
      return u;
    });
    setUsersList(updated);
    if (targetUser) {
      updateUserInFirestore(targetUser);
    }
    setToast("User ban status updated.");
    setTimeout(() => setToast(null), 2500);
  }

  function handleResetUsage(uid: string) {
    let targetUser: UserAccountProfile | null = null;
    const updated = usersList.map((u) => {
      if (u.uid === uid) {
        const mod: UserAccountProfile = { ...u, usageCount: 0 };
        targetUser = mod;
        return mod;
      }
      return u;
    });
    setUsersList(updated);
    if (targetUser) {
      updateUserInFirestore(targetUser);
    }
    setToast("User quota usage reset to 0.");
    setTimeout(() => setToast(null), 2500);
  }

  return (
    <div className="space-y-8">
      {/* Header card */}
      <section className="rounded-3xl border border-royal-500/30 bg-gradient-to-b from-royal-500/10 to-obsidian p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              SUPER ADMIN CONSOLE · {SUPER_ADMIN_EMAIL}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-mist-50 mt-2">
              System Quota & Member Tier Administration
            </h1>
            <p className="text-sm text-mist-400 mt-1 max-w-xl">
              Dynamically calibrate account limits and upgrade member accounts from Free to Premium.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-mono text-mist-400 bg-ink-950/80 px-4 py-2 rounded-2xl border border-ink-700/60">
            <span>Admin:</span>
            <span className="text-mist-50 font-bold">{user?.email}</span>
          </div>
        </div>

        {toast && (
          <div className="mt-4 rounded-xl bg-emerald-500/20 border border-emerald-400/40 px-4 py-2.5 text-xs font-medium text-emerald-200">
            {toast}
          </div>
        )}
      </section>

      {/* Limits Config Form */}
      <section className="ios-card rounded-3xl p-6 sm:p-8">
        <h2 className="text-lg font-semibold text-mist-50 flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-royal-400" />
          Dynamic Tier Calibration
        </h2>
        <p className="text-xs text-mist-400 mt-1">
          Adjust the maximum allowed report generations per member category. Changes apply immediately.
        </p>

        <form onSubmit={handleSaveLimits} className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-mist-300 mb-2">
              Free Tier Limit (Reports)
            </label>
            <input
              type="number"
              min={1}
              max={10}
              value={freeLimit}
              onChange={(e) => setFreeLimit(parseInt(e.target.value, 10) || 1)}
              className="ios-input w-full rounded-2xl px-4 py-3 text-sm font-mono"
            />
            <span className="text-[11px] text-mist-400 mt-1 block">Default: 2 reports</span>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-mist-300 mb-2">
              Premium Tier Limit (Reports)
            </label>
            <input
              type="number"
              min={5}
              max={100}
              value={premiumLimit}
              onChange={(e) => setPremiumLimit(parseInt(e.target.value, 10) || 10)}
              className="ios-input w-full rounded-2xl px-4 py-3 text-sm font-mono"
            />
            <span className="text-[11px] text-mist-400 mt-1 block">Default: 15 reports</span>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              className="w-full rounded-2xl bg-royal-500 px-6 py-3 text-sm font-semibold text-mist-50 shadow-lg shadow-royal-500/30 transition hover:bg-royal-600 active:scale-[0.99]"
            >
              Save Dynamic Limits
            </button>
          </div>
        </form>
      </section>

      {/* Member Management Table */}
      <section className="ios-card rounded-3xl p-6 sm:p-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-mist-50 flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
              Registered SSO Users & Quota Usage
            </h2>
            <p className="text-xs text-mist-400 mt-1">
              Inspect user quotas, upgrade tiers, or reset usage counts.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-mist-300">
            <thead className="border-b border-ink-700/60 text-[11px] uppercase tracking-wider text-mist-400">
              <tr>
                <th className="py-3 px-3 font-semibold">User</th>
                <th className="py-3 px-3 font-semibold">Tier</th>
                <th className="py-3 px-3 font-semibold">Usage</th>
                <th className="py-3 px-3 font-semibold">Status</th>
                <th className="py-3 px-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-800/40">
              {usersList.map((u) => {
                const max =
                  u.tier === "admin"
                    ? 99999
                    : u.tier === "premium"
                    ? systemConfig.premiumTierLimit
                    : systemConfig.freeTierLimit;
                const isExhausted = u.tier !== "admin" && u.usageCount >= max;

                return (
                  <tr key={u.uid} className="hover:bg-white/[0.02]">
                    <td className="py-3 px-3">
                      <div className="font-semibold text-mist-50">{u.displayName}</div>
                      <div className="text-[11px] text-mist-400 font-mono">{u.email}</div>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          u.tier === "admin"
                            ? "bg-purple-500/20 text-purple-300 border border-purple-400/30"
                            : u.tier === "premium"
                            ? "bg-amber-500/20 text-amber-300 border border-amber-400/30"
                            : "bg-ink-800 text-mist-300"
                        }`}
                      >
                        {u.tier}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono">
                      {u.usageCount} / {u.tier === "admin" ? "∞" : max}
                    </td>
                    <td className="py-3 px-3">
                      {u.isBanned ? (
                        <span className="inline-flex rounded-full bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-300 border border-rose-400/30">
                          Banned
                        </span>
                      ) : isExhausted ? (
                        <span className="text-amber-400 font-medium">Limit Reached</span>
                      ) : (
                        <span className="text-emerald-400 font-medium">Active</span>
                      )}
                      {u.tier === "premium" && u.premiumEndDate && (
                        <div className="text-[10px] text-mist-400 font-mono mt-0.5">
                          Expires: {u.premiumEndDate}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right space-x-1.5">
                      {u.tier !== "admin" && (
                        <>
                          <button
                            type="button"
                            onClick={() => handleToggleTier(u.uid)}
                            className="rounded-xl border border-ink-700 bg-ink-900 px-2.5 py-1 text-[11px] font-medium text-mist-200 hover:bg-ink-800"
                          >
                            Set {u.tier === "free" ? "Premium" : "Free"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleToggleBan(u.uid)}
                            className={`rounded-xl border px-2.5 py-1 text-[11px] font-medium ${
                              u.isBanned
                                ? "border-emerald-700 bg-emerald-950 text-emerald-300 hover:bg-emerald-900"
                                : "border-rose-700 bg-rose-950 text-rose-300 hover:bg-rose-900"
                            }`}
                          >
                            {u.isBanned ? "Unban" : "Ban"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleResetUsage(u.uid)}
                            className="rounded-xl border border-ink-700 bg-ink-900 px-2.5 py-1 text-[11px] font-medium text-skysoft hover:bg-ink-800"
                          >
                            Reset
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
