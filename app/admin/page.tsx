"use client";

import { useCallback, useEffect, useState } from "react";
import { api, ApiError, clearAuth, setAuth } from "@/lib/api";
import type { AdminUser, LogRow, User } from "@/lib/types";
import Login from "@/components/Login";
import { ErrorBanner } from "@/components/ui";
import { LangToggle, useI18n } from "@/lib/i18n";
import Link from "next/link";
import SocratesPanel from "@/components/SocratesAdmin";

const ROLE_LABEL: Record<string, string> = {
  admin: "admin",
  analyst: "analyst",
  viewer: "viewer",
};

function KeyModal({
  title,
  keyValue,
  onClose,
  t,
}: {
  title: string;
  keyValue: string;
  onClose: () => void;
  t: (k: string, v?: Record<string, string | number>) => string;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4"
      onClick={onClose}
    >
      <div
        className="fade-in w-full max-w-lg rounded-xl border border-gold/40 bg-panel p-5 sm:p-6"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <h2 className="text-lg font-bold text-gold">{title}</h2>
        <p className="mt-2 text-sm text-mut">{t("admin.modalText")}</p>
        <div className="mt-4 flex items-center gap-2 rounded-lg border border-line bg-ink px-3 py-2.5">
          <code className="flex-1 break-all font-mono text-sm text-long">
            {keyValue}
          </code>
          <button
            type="button"
            onClick={() => navigator.clipboard.writeText(keyValue)}
            className="rounded-md border border-line bg-panel2 px-2.5 py-1.5 text-xs text-txt transition-colors hover:border-gold/50 hover:text-gold"
          >
            {t("admin.copy")}
          </button>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full rounded-lg bg-gold py-2.5 font-semibold text-ink hover:bg-gold/90"
        >
          {t("admin.close")}
        </button>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const { t } = useI18n();
  const [user, setUser] = useState<User | null>(null);
  const [checked, setChecked] = useState(false);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [logs, setLogs] = useState<LogRow[]>([]);
  const [showLogs, setShowLogs] = useState(false);
  const [tab, setTab] = useState<"users" | "socrates">("users");
  const [newKey, setNewKey] = useState<{
    kind: "created" | "added";
    username: string;
    key: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const [u, l] = await Promise.all([api.admin.users(), api.admin.logs()]);
      setUsers(u.users);
      setLogs(l.logs);
    } catch (err) {
      if (err instanceof ApiError) setError(err.message);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const me = await api.me();
        if (cancelled) return;
        setUser(me.user);
        await load();
      } catch {
        /* 401/сбой сети — показываем Login */
      } finally {
        if (!cancelled) setChecked(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [load]);

  async function createUser(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    const username = String(fd.get("username") || "").trim();
    const role = String(fd.get("role") || "analyst");
    const keyName = String(fd.get("key_name") || "").trim();
    if (!username) return;
    try {
      const res = await api.admin.createUser(username, role, keyName || undefined);
      setNewKey({
        kind: "created",
        username: res.user.username,
        key: res.user.key,
      });
      e.currentTarget.reset();
      await load();
    } catch (err) {
      if (err instanceof ApiError) setError(err.message);
    }
  }

  async function addKey(userId: number, username: string) {
    setError(null);
    try {
      const res = await api.admin.addKey(userId, username);
      setNewKey({ kind: "added", username, key: res.key });
      await load();
    } catch (err) {
      if (err instanceof ApiError) setError(err.message);
    }
  }

  async function setRole(userId: number, role: string) {
    setError(null);
    try {
      await api.admin.setRole(userId, role);
      await load();
    } catch (err) {
      if (err instanceof ApiError) setError(err.message);
    }
  }

  async function toggleActive(user: AdminUser) {
    setError(null);
    try {
      await api.admin.setActive(user.id, user.active === 0);
      await load();
    } catch (err) {
      if (err instanceof ApiError) setError(err.message);
    }
  }

  async function revoke(keyId: number) {
    setError(null);
    try {
      await api.admin.revokeKey(keyId);
      await load();
    } catch (err) {
      if (err instanceof ApiError) setError(err.message);
    }
  }

  if (!checked) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <div className="skeleton h-64 w-full max-w-md rounded-xl" />
      </main>
    );
  }

  if (!user) {
    return (
      <Login
        onLogin={(u, remember) => {
          setAuth(u, remember);
          setUser(u);
          load().catch(() => undefined);
        }}
      />
    );
  }

  if (user.role !== "admin" || user.key_tag !== "admin") {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-mut">{t("admin.access")}</p>
          <Link href="/" className="mt-3 inline-block text-gold hover:underline">
            {t("admin.home")}
          </Link>
        </div>
      </main>
    );
  }

  const groups = new Map<number, AdminUser[]>();
  for (const u of users) {
    const arr = groups.get(u.id) || [];
    arr.push(u);
    groups.set(u.id, arr);
  }

  return (
    <main className="mx-auto max-w-[1600px] px-4 pb-16">
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line/70 py-3">
        <Link href="/" className="text-lg font-bold tracking-[0.25em] text-txt hover:text-gold">
          АФИНА
        </Link>
        <span className="hidden text-sm text-mut sm:inline">{t("admin.title")}</span>
        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          <LangToggle />
          <button
            type="button"
            onClick={async () => {
              try {
                await api.logout();
              } catch {
                /* ignore */
              }
              clearAuth();
              setUser(null);
            }}
            className="rounded-lg border border-line px-3 py-1.5 text-sm text-mut hover:border-short/50 hover:text-danger"
          >
            {t("nav.logout")}
          </button>
        </div>
      </header>

      <div className="mt-5">
        <ErrorBanner error={error} onClose={() => setError(null)} />
      </div>

      <div className="mt-5 flex gap-2 border-b border-line/70">
        <button
          type="button"
          onClick={() => setTab("users")}
          className={`rounded-t-lg border-b-2 px-4 py-2 text-sm font-semibold transition-colors ${
            tab === "users"
              ? "border-gold bg-panel text-gold"
              : "border-transparent text-mut hover:text-txt"
          }`}
        >
          {t("admin.tabUsers")}
        </button>
        <button
          type="button"
          onClick={() => setTab("socrates")}
          className={`rounded-t-lg border-b-2 px-4 py-2 text-sm font-semibold transition-colors ${
            tab === "socrates"
              ? "border-gold bg-panel text-gold"
              : "border-transparent text-mut hover:text-txt"
          }`}
        >
          {t("admin.tabSocrates")}
        </button>
      </div>

      {tab === "socrates" ? (
        <SocratesPanel />
      ) : (
        <>
      <section className="mt-5 rounded-xl border border-line bg-panel p-5">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gold">
          {t("admin.newUser")}
        </h2>
        <form onSubmit={createUser} className="flex flex-wrap items-end gap-3">
          <div className="min-w-[200px] flex-1 basis-full sm:basis-auto">
            <label className="mb-1.5 block text-xs text-dim">{t("admin.username")}</label>
            <input
              name="username"
              required
              placeholder={t("admin.usernamePh")}
              className="w-full rounded-lg border border-line bg-ink px-3 py-2.5 text-sm text-txt placeholder:text-dim focus:border-gold/60 focus:outline-none max-sm:text-base"
            />
          </div>
          <div className="min-w-[140px] flex-1 basis-full sm:basis-auto">
            <label className="mb-1.5 block text-xs text-dim">{t("admin.role")}</label>
            <select
              name="role"
              defaultValue="analyst"
              className="w-full rounded-lg border border-line bg-ink px-3 py-2.5 text-sm text-txt focus:border-gold/60 focus:outline-none max-sm:text-base"
            >
              <option value="admin">admin</option>
              <option value="analyst">analyst</option>
              <option value="viewer">viewer</option>
            </select>
          </div>
          <div className="min-w-[160px] flex-1 basis-full sm:basis-auto">
            <label className="mb-1.5 block text-xs text-dim">{t("admin.keyName")}</label>
            <input
              name="key_name"
              placeholder={t("admin.keyNamePh")}
              className="w-full rounded-lg border border-line bg-ink px-3 py-2.5 text-sm text-txt placeholder:text-dim focus:border-gold/60 focus:outline-none max-sm:text-base"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-lg bg-gold px-5 py-2.5 font-semibold text-ink hover:bg-gold/90 sm:w-auto"
          >
            {t("admin.create")}
          </button>
        </form>
      </section>

      <section className="mt-5 rounded-xl border border-line bg-panel">
        <h2 className="border-b border-line/60 px-5 py-3 text-sm font-semibold uppercase tracking-wider text-gold">
          {t("admin.usersTitle")}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-line/60 text-xs uppercase tracking-wider text-dim">
                <th className="px-5 py-2.5 font-medium">{t("admin.colUser")}</th>
                <th className="px-3 py-2.5 font-medium">{t("admin.colRole")}</th>
                <th className="px-3 py-2.5 font-medium">{t("admin.colStatus")}</th>
                <th className="px-3 py-2.5 font-medium">{t("admin.colKeys")}</th>
                <th className="px-5 py-2.5 text-right font-medium">{t("admin.colActions")}</th>
              </tr>
            </thead>
            <tbody>
              {[...groups.entries()].map(([userId, rows]) => {
                const u = rows[0];
                return (
                <tr
                  key={userId}
                  className="border-b border-line/40 last:border-b-0"
                >
                  <td className="px-5 py-3">
                    <span className="font-semibold text-txt">{u.username}</span>
                    <span className="ml-2 font-mono text-xs text-dim">
                      {t("admin.created", { time: u.created_at })}
                    </span>
                  </td>
                  <td className="px-3 py-3">
                    <select
                      value={u.role}
                      onChange={(e) => setRole(u.id, e.target.value)}
                      className="rounded-md border border-line bg-ink px-2 py-1 text-xs text-txt focus:border-gold/60 focus:outline-none"
                    >
                      {Object.entries(ROLE_LABEL).map(([v, l]) => (
                        <option key={v} value={v}>
                          {l}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-3">
                    <button
                      type="button"
                      onClick={() => toggleActive(u)}
                      className={`rounded-md border px-2 py-1 text-xs font-medium transition-colors ${
                        u.active
                          ? "border-long/40 bg-long/10 text-long hover:bg-long/20"
                          : "border-short/40 bg-short/10 text-short hover:bg-short/20"
                      }`}
                    >
                      {u.active ? t("admin.active") : t("admin.inactive")}
                    </button>
                  </td>
                  <td className="px-3 py-3">
                    <div className="space-y-1">
                      {rows.map((x) => (
                        <div
                          key={x.key_id}
                          className="flex items-center gap-2 font-mono text-xs"
                        >
                          <span
                            className={
                              x.revoked
                                ? "line-through text-dim"
                                : x.last_used
                                  ? "text-txt"
                                  : "text-mut"
                            }
                          >
                            {x.key_name || t("admin.keyLabel", { id: x.key_id ?? "" })}
                          </span>
                          <span className="text-dim">
                            {x.last_used
                              ? t("admin.lastUsed", { time: x.last_used })
                              : t("admin.neverUsed")}
                          </span>
                          {x.revoked ? (
                            <span className="text-short">{t("admin.revoked")}</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => revoke(x.key_id!)}
                              className="text-dim underline-offset-2 hover:text-short hover:underline"
                            >
                              {t("admin.revoke")}
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => addKey(u.id, u.username)}
                      className="rounded-md border border-line px-2.5 py-1.5 text-xs text-mut transition-colors hover:border-gold/50 hover:text-gold"
                    >
                      {t("admin.addKey")}
                    </button>
                  </td>
                </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-5 rounded-xl border border-line bg-panel">
        <button
          type="button"
          onClick={() => setShowLogs((v) => !v)}
          aria-expanded={showLogs}
          className="flex w-full items-center justify-between px-5 py-3 text-sm font-semibold uppercase tracking-wider text-gold"
        >
          {t("admin.logs")}
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden
            className={`text-dim transition-transform ${showLogs ? "rotate-180" : ""}`}
          >
            <path
              d="M3 6l5 5 5-5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </button>
        {showLogs && (
          <div className="max-h-96 overflow-auto border-t border-line/60">
            <table className="w-full min-w-[720px] text-left text-xs">
              <thead className="sticky top-0 bg-panel">
                <tr className="text-dim">
                  <th className="px-5 py-2 font-medium">{t("admin.logTime")}</th>
                  <th className="px-3 py-2 font-medium">{t("admin.logWho")}</th>
                  <th className="px-3 py-2 font-medium">{t("admin.logEndpoint")}</th>
                  <th className="px-3 py-2 font-medium">{t("admin.logCode")}</th>
                  <th className="px-5 py-2 font-medium">{t("admin.logParams")}</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((l) => (
                  <tr key={l.id} className="border-t border-line/30">
                    <td className="px-5 py-1.5 font-mono text-dim">{l.created_at}</td>
                    <td className="px-3 py-1.5">{l.username || "—"}</td>
                    <td className="px-3 py-1.5 font-mono text-txt/80">{l.endpoint}</td>
                    <td
                      className={`px-3 py-1.5 font-mono ${
                        (l.status ?? 0) >= 400 ? "text-short" : "text-long"
                      }`}
                    >
                      {l.status}
                    </td>
                    <td className="max-w-[300px] truncate px-5 py-1.5 text-mut">
                      {l.params || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
        </>
      )}

      {newKey && (
        <KeyModal
          title={t(
            newKey.kind === "created" ? "admin.modalTitle" : "admin.newKeyTitle",
            { user: newKey.username },
          )}
          keyValue={newKey.key}
          onClose={() => setNewKey(null)}
          t={t}
        />
      )}
    </main>
  );
}
