"use client";

import { useState } from "react";
import { api, ApiError } from "@/lib/api";
import type { User } from "@/lib/types";
import { ErrorBanner } from "./ui";
import { LangToggle, useI18n } from "@/lib/i18n";

export default function Login({
  onLogin,
}: {
  onLogin: (user: User, remember: boolean) => void;
}) {
  const { t } = useI18n();
  const [key, setKey] = useState("");
  const [remember, setRemember] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!key.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await api.login(key.trim(), remember);
      onLogin(res.user, remember);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.status === 401) setError(t("login.error.badkey"));
        else if (err.status === 429) setError(t("login.error.toomany"));
        else if (err.status === 0) setError(t("login.error.network"));
        else setError(err.message);
      } else {
        setError(t("login.error.network"));
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="relative flex min-h-full flex-1 items-center justify-center px-4 py-10 sm:py-16">
      <div className="absolute right-4 top-4">
        <LangToggle />
      </div>
      <div className="fade-in w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-gold/30 bg-gradient-to-br from-panel2 to-panel">
            <svg width="34" height="34" viewBox="0 0 40 40" fill="none" aria-hidden>
              <path
                d="M4 20h6l4-10 6 20 4-10h12"
                stroke="#e8b04b"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <h1 className="text-2xl font-bold tracking-[0.2em] text-txt">АФИНА</h1>
          <p className="mt-1 text-sm text-mut">{t("brand.subtitle")}</p>
        </div>

        <form
          onSubmit={submit}
          className="space-y-4 rounded-xl border border-line bg-panel p-5 sm:p-6"
        >
          <div>
            <label
              htmlFor="key"
              className="mb-1.5 block text-sm font-medium text-txt"
            >
              {t("login.key")}
            </label>
            <input
              id="key"
              type="password"
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder={t("login.placeholder")}
              autoComplete="off"
              autoFocus
              className="w-full rounded-lg border border-line bg-ink px-3 py-2.5 font-mono text-sm text-txt placeholder:text-dim focus:border-gold/60 focus:outline-none focus:ring-2 focus:ring-gold/20 max-sm:text-base"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-sm text-mut select-none">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-4 w-4 rounded border-line bg-ink accent-gold"
            />
            {t("login.remember")}
          </label>

          <ErrorBanner error={error} />

          <button
            type="submit"
            disabled={busy || !key.trim()}
            className="w-full rounded-lg bg-gold py-2.5 font-semibold text-ink transition-colors hover:bg-gold/90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {busy ? t("login.checking") : t("login.button")}
          </button>
        </form>
      </div>
    </main>
  );
}
