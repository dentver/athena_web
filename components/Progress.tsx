"use client";

import type { RunState } from "@/lib/types";
import { useI18n } from "@/lib/i18n";

const STEP_KEYS: Record<string, string> = {
  snapshot: "step.snapshot",
  news: "step.news",
  ares: "step.ares",
  poseidon: "step.poseidon",
  midas: "step.midas",
  glass: "step.glass",
  onchain: "step.onchain",
  journalist: "step.journalist",
  themis: "step.themis",
  hades: "step.hades",
};

function StepRow({
  step,
  t,
}: {
  step: { name?: string; ok?: boolean };
  t: (k: string, v?: Record<string, string | number>) => string;
}) {
  return (
    <li className="flex items-center gap-2.5 py-1.5">
      {step.ok === undefined ? (
        <span className="pulse-dot h-2.5 w-2.5 rounded-full bg-gold" />
      ) : step.ok ? (
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden>
          <path
            d="M2.5 8.5l3.5 3.5 7-7.5"
            stroke="#22c55e"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      ) : (
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden>
          <path
            d="M3 8h10"
            stroke="#ef4444"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      )}
      <span
        className={`text-sm ${step.ok === undefined ? "text-txt" : step.ok ? "text-long" : "text-short"}`}
      >
        {step.name || "…"}
      </span>
      {typeof step.ok === "boolean" && (
        <span className="ml-auto font-mono text-xs text-dim">
          {step.ok ? t("progress.ok") : t("progress.fail")}
        </span>
      )}
    </li>
  );
}

export default function ProgressTracker({ run }: { run: RunState }) {
  const { t } = useI18n();
  const steps = run.steps || {};
  const entries = Object.entries(steps);
  const current = run.current
    ? {
        name: t(STEP_KEYS[run.current] || "step.generic", {
          name: run.current,
        }),
        ok: undefined as undefined,
      }
    : null;
  const doneCount = entries.filter(([, s]) => typeof s.ok === "boolean").length;
  const total = run.total ?? entries.length;

  return (
    <section className="fade-in rounded-xl border border-gold/25 bg-panel">
      <header className="flex flex-wrap items-center gap-3 border-b border-line/60 px-4 py-3 sm:px-5">
        <span className="pulse-dot h-2.5 w-2.5 rounded-full bg-gold" />
        <h2 className="text-sm font-semibold text-gold">
          {t("progress.thinking", { done: doneCount, total: total })}
        </h2>
        {run.started && (
          <span className="ml-auto font-mono text-xs text-dim">
            {t("progress.started", { time: run.started })}
          </span>
        )}
      </header>
      <ul className="px-4 py-3 sm:px-5">
        {entries.map(([key, step]) => (
          <StepRow
            key={key}
            step={{
              ...step,
              name: t(STEP_KEYS[key] || "step.generic", { name: key }),
            }}
            t={t}
          />
        ))}
        {current && <StepRow step={current} t={t} />}
      </ul>
    </section>
  );
}
