"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api, ApiError, clearAuth, setAuth } from "@/lib/api";
import type {
  AnalystEntry,
  Answers,
  RunState,
  User,
} from "@/lib/types";
import Login from "@/components/Login";
import ProgressTracker from "@/components/Progress";
import { HadesCard, ThemisCard } from "@/components/Cards";
import { ErrorBanner, Skeleton } from "@/components/ui";
import { LangToggle, useI18n } from "@/lib/i18n";
import Link from "next/link";

const HORIZONS = [1, 2, 4, 6, 12, 24];
const LEVERAGES = [1, 3, 5, 10, 25, 50, 100];

interface FormValues {
  horizon: number;
  leverage: number;
}

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <svg width="26" height="26" viewBox="0 0 40 40" fill="none" aria-hidden>
        <path
          d="M4 20h6l4-10 6 20 4-10h12"
          stroke="#e8b04b"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="text-lg font-bold tracking-[0.25em] text-txt">АФИНА</span>
      <span className="mt-0.5 hidden font-mono text-[11px] text-dim sm:inline">
        BTCUSDT
      </span>
    </div>
  );
}

export default function Page() {
  const { t } = useI18n();
  const [user, setUser] = useState<User | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [latest, setLatest] = useState<Answers | null>(null);
  const [analysts, setAnalysts] = useState<Record<string, AnalystEntry> | null>(
    null,
  );
  const [run, setRun] = useState<RunState | null>(null);
  const [form, setForm] = useState<FormValues>({
    horizon: 24,
    leverage: 25,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const isRunning = run?.status === "running";

  const refreshData = useCallback(async () => {
    const [la, an] = await Promise.allSettled([api.latest(), api.analysts()]);
    if (la.status === "fulfilled") setLatest(la.value.answers);
    if (an.status === "fulfilled") setAnalysts(an.value.analysts);
  }, []);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const me = await api.me();
        if (cancelled) return;
        setUser(me.user);
        const ov = await api.statusOverview();
        if (cancelled) return;
        if (ov.active) setRun(ov.active);
        await refreshData();
      } catch (err) {
        if (cancelled) return;
        // 401 — сессия точно истекла/отозвана: локальные данные стираем.
        // Сетевые и серверные ошибки (статус 0/5xx — API временно недоступен,
        // например при перезапуске) сохранённый «запомнить меня» не трогают.
        if (err instanceof ApiError && err.status === 401) clearAuth();
      } finally {
        if (!cancelled) setAuthChecked(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [refreshData]);

  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(async () => {
      try {
        const st = await api.status(run.run_id);
        setRun(st);
        if (st.status === "done" || st.status === "error") {
          stopPolling();
          await refreshData();
          if (st.status === "done" && st.failed && st.failed.length > 0) {
            setError(
              t("run.error.done", { failed: st.failed.join(", ") }),
            );
          }
        }
      } catch {
        stopPolling();
        setError(t("run.error.status"));
      }
    }, 3000);
    pollRef.current = id;
    return stopPolling;
  }, [run?.run_id, isRunning, refreshData, stopPolling, t]);

  async function startForecast() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await api.analyze({
        horizon: form.horizon,
        leverage: form.leverage,
      });
      setRun({
        ok: false,
        run_id: res.run_id,
        status: "running",
        current: null,
        steps: {},
      });
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        const payload = err.payload as { run_id?: string } | undefined;
        if (payload?.run_id) {
          try {
            const st = await api.status(payload.run_id);
            setRun(st);
          } catch {
            setError(t("run.error.connect"));
          }
        } else {
          setError(t("run.error.other"));
        }
      } else if (err instanceof ApiError && err.status === 403) {
        setError(t("run.error.role"));
      } else {
        setError(
          err instanceof ApiError && err.status === 0
            ? t("run.error.network")
            : err instanceof ApiError
              ? err.message
              : t("run.error.start"),
        );
      }
    } finally {
      setBusy(false);
    }
  }

  function handleLogin(user: User, remember: boolean) {
    setAuth(user, remember);
    setUser(user);
    refreshData().catch(() => undefined);
  }

  async function logout() {
    try {
      await api.logout();
    } catch {
      // даже если сервер недоступен — локальные данные очищаем
    }
    clearAuth();
    stopPolling();
    setUser(null);
    setRun(null);
    setLatest(null);
  }

  if (!authChecked) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <div className="skeleton h-64 w-full max-w-md rounded-xl" />
      </main>
    );
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  const canRun = user.role === "admin" || user.role === "analyst";

  return (
    <main className="mx-auto max-w-7xl px-4 pb-16">
      <header className="sticky top-0 z-10 flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line/70 bg-ink/90 px-3 py-3 backdrop-blur sm:px-2 sm:py-2.5">
        <Logo />
        <nav className="ml-auto flex flex-wrap items-center gap-1.5 sm:gap-2">
          {user.role === "admin" && user.key_tag === "admin" && (
            <Link
              href="/admin"
              className="rounded-lg border border-line bg-panel px-3 py-1.5 text-sm text-mut transition-colors hover:border-gold/40 hover:text-gold"
            >
              {t("nav.users")}
            </Link>
          )}
          <LangToggle />
          <span className="rounded-lg border border-line bg-panel2 px-2.5 py-1.5 text-xs sm:px-3 sm:text-sm">
            <span className="text-mut">{user.username}</span>
            <span className="ml-2 hidden rounded bg-panel3 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-gold sm:inline">
              {user.role}
            </span>
          </span>
          <button
            type="button"
            onClick={logout}
            className="rounded-lg border border-line px-2.5 py-1.5 text-sm text-mut transition-colors hover:border-short/50 hover:text-danger"
          >
            {t("nav.logout")}
          </button>
        </nav>
      </header>

      <section className="mt-4 rounded-xl border border-line bg-panel p-4 sm:mt-6 sm:p-5">
        <div className="grid items-end gap-4 lg:grid-cols-[1fr_1fr_1fr_1fr_auto]">
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-dim">
              {t("form.coin")}
            </label>
            <select
              disabled
              value="BTCUSDT"
              className="w-full cursor-not-allowed rounded-lg border border-line bg-ink px-3 py-2.5 text-sm text-mut"
            >
              <option value="BTCUSDT">BTCUSDT</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-dim">
              {t("form.horizon")}
            </label>
            <select
              value={form.horizon}
              onChange={(e) => setForm((f) => ({ ...f, horizon: Number(e.target.value) }))}
              className="w-full rounded-lg border border-line bg-ink px-3 py-2.5 text-sm text-txt focus:border-gold/60 focus:outline-none max-sm:text-base"
            >
              {HORIZONS.map((h) => (
                <option key={h} value={h}>
                  {t(`horizon.${h}`)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-dim">
              {t("form.leverage")}
            </label>
            <select
              value={form.leverage}
              onChange={(e) => setForm((f) => ({ ...f, leverage: Number(e.target.value) }))}
              className="w-full rounded-lg border border-line bg-ink px-3 py-2.5 text-sm text-txt focus:border-gold/60 focus:outline-none max-sm:text-base"
            >
              {LEVERAGES.map((l) => (
                <option key={l} value={l}>
                  ×{l}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={startForecast}
            disabled={!canRun || busy || isRunning}
            title={
              !canRun
                ? t("form.viewerHint")
                : undefined
            }
            className="h-[42px] whitespace-nowrap rounded-lg bg-gold px-5 font-semibold text-ink transition-colors hover:bg-gold/90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isRunning ? t("form.running") : busy ? t("form.starting") : t("form.run")}
          </button>
        </div>
        {!canRun && (
          <p className="mt-3 text-xs text-mut">{t("form.viewerHint")}</p>
        )}
      </section>

      {error && (
        <div className="mt-4">
          <ErrorBanner error={error} onClose={() => setError(null)} />
        </div>
      )}

      {isRunning && (
        <div className="mt-4">
          <ProgressTracker run={run} />
        </div>
      )}

      <section className="mt-6">
        {run?.status === "done" && run.answers ? (
          <Results
            t={t}
            answers={run.answers}
            analysts={analysts}
            runStarted={run.started}
            runFinished={run.finished}
          />
        ) : !run && latest ? (
          <>
            <div className="mb-3 flex items-center gap-2">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-mut">
                {t("results.latest")}
              </h2>
              <span className="rounded bg-panel2 px-2 py-0.5 text-[10px] uppercase tracking-wider text-dim">
                {t("results.cache")}
              </span>
            </div>
            <Results t={t} answers={latest} analysts={analysts} />
          </>
        ) : !run && !latest ? (
          <div className="rounded-xl border border-dashed border-line px-6 py-14 text-center text-mut">
            {t("results.empty")}
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            <Skeleton className="h-[420px]" />
            <Skeleton className="h-[420px]" />
          </div>
        )}
      </section>
    </main>
  );
}

function Results({
  answers,
  analysts,
  analystsLoading = false,
  runStarted,
  runFinished,
  t,
}: {
  answers: Answers;
  analysts: Record<string, AnalystEntry> | null;
  analystsLoading?: boolean;
  runStarted?: string;
  runFinished?: string;
  t: (k: string, v?: Record<string, string | number>) => string;
}) {
  return (
    <div className="space-y-3">
      {(runStarted || runFinished) && (
        <p className="font-mono text-xs text-dim">
          {runStarted && <>{t("results.started", { time: runStarted })} · </>}
          {runFinished && <>{t("results.finished", { time: runFinished })}</>}
        </p>
      )}
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <ThemisCard
          answer={answers.themis}
          analysts={analysts}
          analystsLoading={analystsLoading}
        />
        <HadesCard answer={answers.hades} />
      </div>
    </div>
  );
}
