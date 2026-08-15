"use client";

import { useState } from "react";
import type { AnalystEntry } from "@/lib/types";
import { DirectionBadge } from "./ui";
import { useI18n, type I18nFn } from "@/lib/i18n";

const ANALYST_ORDER: { key: string; labelKey: string }[] = [
  { key: "ares", labelKey: "agent.ares" },
  { key: "poseidon", labelKey: "agent.poseidon" },
  { key: "midas", labelKey: "agent.midas" },
  { key: "glass", labelKey: "agent.glass" },
  { key: "onchain", labelKey: "agent.onchain" },
  { key: "journalist", labelKey: "agent.journalist" },
];

export default function Analysts({
  analysts,
  loading,
}: {
  analysts: Record<string, AnalystEntry> | null;
  loading: boolean;
}) {
  const { t } = useI18n();
  const [openKey, setOpenKey] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="space-y-2">
        <div className="skeleton h-9 w-full rounded-lg" />
        <div className="skeleton h-9 w-full rounded-lg" />
      </div>
    );
  }

  if (!analysts) return null;

  const chips = ANALYST_ORDER.filter((a) => analysts[a.key]);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        {chips.map(({ key, labelKey }) => {
          const entry = analysts[key];
          const ai = entry?.ai_json;
          const dir = ai?.direction;
          const open = openKey === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setOpenKey(open ? null : key)}
              aria-expanded={open}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                open
                  ? "border-gold/60 bg-gold/10 text-gold"
                  : "border-line bg-panel2 hover:bg-panel3"
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  dir === "up"
                    ? "bg-long"
                    : dir === "down"
                      ? "bg-short"
                      : "bg-neu"
                }`}
              />
              {t(labelKey)}
              {ai?.confidence != null && (
                <span className="font-mono text-xs text-dim">
                  {ai.confidence}%
                </span>
              )}
              <svg
                width="10"
                height="10"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden
                className={`text-dim transition-transform ${open ? "rotate-180" : ""}`}
              >
                <path
                  d="M3 6l5 5 5-5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          );
        })}
        {chips.length === 0 && (
          <p className="text-sm text-mut">{t("analysts.empty")}</p>
        )}
      </div>

      {openKey && analysts[openKey] && (
        <AnalystPanel key={openKey} entry={analysts[openKey]} t={t} />
      )}
    </div>
  );
}

function AnalystPanel({
  entry,
  t,
}: {
  entry: AnalystEntry;
  t: I18nFn;
}) {
  const { lang } = useI18n();
  const ai = entry.ai_json;
  const eng = entry.engine_json as {
    price?: number;
    timeframes?: string[];
    timestamp?: string;
  } | null;
  if (!ai) {
    return (
      <div className="fade-in rounded-lg border border-line bg-panel2 px-4 py-3 text-sm text-mut">
        {t("analysts.unavailable", { time: entry.timestamp_msk })}
      </div>
    );
  }
  const ru = lang === "ru" && ai.ru ? ai.ru : null;
  const summary = ru?.summary ?? ai.summary;
  const argsFor = ru?.arguments_for ?? ai.arguments_for;
  const argsAgainst = ru?.arguments_against ?? ai.arguments_against;
  return (
    <div className="fade-in space-y-3 rounded-lg border border-line bg-panel2 px-4 py-4">
      <div className="flex flex-wrap items-center gap-3">
        <DirectionBadge direction={ai.direction} />
        <span className="font-mono text-sm text-txt">
          Up {ai.probability_up}% / Down {ai.probability_down}%
        </span>
        <span className="text-sm text-mut">
          {t("analysts.confidence", { c: ai.confidence })}
        </span>
        {ai.signal_quality && (
          <span className="rounded border border-line bg-panel3 px-2 py-0.5 text-xs text-mut">
            {t(`quality.${ai.signal_quality}`)}
          </span>
        )}
        <span className="ml-auto font-mono text-xs text-dim">
          {entry.timestamp_msk}
        </span>
      </div>

      {ai.horizon && (
        <p className="text-xs text-dim">{t("analysts.horizon", { h: ai.horizon })}</p>
      )}

      {summary && <p className="text-sm leading-relaxed text-txt/90">{summary}</p>}

      <div className="grid gap-3 md:grid-cols-2">
        {argsFor?.length > 0 && (
          <div>
            <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-long">
              {t("analysts.for")}
            </h4>
            <ul className="space-y-1.5">
              {argsFor.map((a, i) => (
                <li key={i} className="flex gap-2 text-sm text-txt/85">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-long/70" />
                  {a}
                </li>
              ))}
            </ul>
          </div>
        )}
        {argsAgainst?.length > 0 && (
          <div>
            <h4 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-short">
              {t("analysts.against")}
            </h4>
            <ul className="space-y-1.5">
              {argsAgainst.map((a, i) => (
                <li key={i} className="flex gap-2 text-sm text-txt/85">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-short/70" />
                  {a}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {(ai.entry != null || ai.stop_loss != null || ai.take_profit != null) && (
        <div className="flex flex-wrap gap-4 font-mono text-sm">
          {ai.entry != null && (
            <span>
              <span className="text-dim">{t("analysts.entry")} </span>
              <span className="text-gold">{ai.entry.toLocaleString("ru-RU")}</span>
            </span>
          )}
          {ai.stop_loss != null && (
            <span>
              <span className="text-dim">SL </span>
              <span className="text-short">{ai.stop_loss.toLocaleString("ru-RU")}</span>
            </span>
          )}
          {ai.take_profit != null && (
            <span>
              <span className="text-dim">TP </span>
              <span className="text-long">{ai.take_profit.toLocaleString("ru-RU")}</span>
            </span>
          )}
        </div>
      )}

      {(ai.provider || ai.model || eng?.price != null) && (
        <p className="border-t border-line/60 pt-2 font-mono text-xs text-dim">
          {eng?.price != null && `price ${eng.price.toLocaleString("ru-RU")} · `}
          {ai.provider && `provider ${ai.provider} · `}
          {ai.model && ai.model}
          {eng?.timeframes?.length ? ` · tf ${eng.timeframes.join("/")}` : ""}
        </p>
      )}
    </div>
  );
}
