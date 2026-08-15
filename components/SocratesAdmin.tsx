"use client";

import { Fragment, useEffect, useState, type ReactNode } from "react";
import { api, ApiError } from "@/lib/api";
import type { EvaluationRow, SocratesLearning } from "@/lib/types";
import { DirectionBadge, QualityBadge, Skeleton } from "@/components/ui";
import { useI18n, type I18nFn } from "@/lib/i18n";

function fmtPct(v: number | null | undefined): string {
  if (v === null || v === undefined) return "—";
  return `${v > 0 ? "+" : ""}${v.toFixed(2)}%`;
}

function fmtNum(v: number | null | undefined): string {
  if (v === null || v === undefined) return "—";
  return v.toLocaleString("ru-RU", { maximumFractionDigits: 0 });
}

function FatBadge({ v }: { v: boolean | null | undefined }) {
  if (v === null || v === undefined) return "—";
  return (
    <span
      className={`rounded-md border px-2 py-0.5 font-mono text-xs font-semibold ${
        v ? "border-long/40 bg-long/10 text-long" : "border-short/40 bg-short/10 text-short"
      }`}
    >
      {v ? "✓" : "✕"}
    </span>
  );
}

function OutcomeBadge({ outcome }: { outcome: string | null | undefined }) {
  if (!outcome) return "—";
  const map: Record<string, string> = {
    hit: "border-long/40 bg-long/10 text-long",
    miss: "border-short/40 bg-short/10 text-short",
  };
  const cls = map[outcome] || "border-line bg-panel2 text-mut";
  const label =
    outcome === "hit" ? "HIT" : outcome === "miss" ? "MISS" : outcome;
  return (
    <span className={`rounded-md border px-2 py-0.5 font-mono text-xs font-semibold ${cls}`}>
      {label}
    </span>
  );
}

function PlanBadge({ plan }: { plan: string | null | undefined }) {
  if (!plan) return "—";
  const map: Record<string, string> = {
    win: "border-long/40 bg-long/10 text-long",
    stop: "border-short/40 bg-short/10 text-short",
  };
  const cls = map[plan] || "border-line bg-panel2 text-mut";
  return (
    <span className={`rounded-md border px-2 py-0.5 font-mono text-xs font-semibold ${cls}`}>
      {plan}
    </span>
  );
}

const EVAL_COLUMNS = [
  { id: "time", label: "socrates.colTime" },
  { id: "requester", label: "socrates.colRequester" },
  { id: "dir", label: "socrates.colDir" },
  { id: "prob", label: "socrates.colProb" },
  { id: "conf", label: "socrates.colConf" },
  { id: "quality", label: "socrates.colQuality" },
  { id: "start", label: "socrates.colStart" },
  { id: "end", label: "socrates.colEnd" },
  { id: "pct", label: "socrates.colPct" },
  { id: "outcome", label: "socrates.colOutcome" },
  { id: "plan", label: "socrates.colPlan" },
  { id: "tp1", label: "TP1" },
  { id: "sl", label: "SL" },
] as const;

type EvalColId = (typeof EVAL_COLUMNS)[number]["id"];

const CELL_RENDERERS: Record<
  EvalColId,
  (e: EvaluationRow, isOpen: boolean, t: I18nFn) => ReactNode
> = {
  time: (e, isOpen) => (
    <td className="whitespace-nowrap px-4 py-2.5 font-mono text-xs text-dim">
      <span className="mr-2 text-gold/70">{isOpen ? "▼" : "▶"}</span>
      {e.forecast_time || "—"}
    </td>
  ),
  requester: (e) => (
    <td className="whitespace-nowrap px-3 py-2.5">
      {e.username ? (
        <div className="flex flex-col">
          <span className="font-mono text-xs font-semibold text-txt">
            {e.username}
          </span>
          {e.requested_at && (
            <span className="font-mono text-[11px] text-dim">
              {e.requested_at}
            </span>
          )}
        </div>
      ) : (
        <span className="text-mut">—</span>
      )}
    </td>
  ),
  dir: (e) => (
    <td className="px-3 py-2.5">
      <DirectionBadge direction={e.direction ?? undefined} />
    </td>
  ),
  prob: (e) => (
    <td className="px-3 py-2.5 font-mono text-xs">
      {e.probability_up !== null && e.probability_up !== undefined
        ? `${e.probability_up.toFixed(0)}%`
        : "—"}
    </td>
  ),
  conf: (e) => (
    <td className="px-3 py-2.5 font-mono text-xs">
      {e.confidence !== null && e.confidence !== undefined
        ? `${e.confidence.toFixed(0)}%`
        : "—"}
    </td>
  ),
  quality: (e) => (
    <td className="px-3 py-2.5">
      <QualityBadge quality={e.signal_quality ?? undefined} />
    </td>
  ),
  start: (e) => (
    <td className="px-3 py-2.5 font-mono text-xs">{fmtNum(e.price_start)}</td>
  ),
  end: (e) => (
    <td className="px-3 py-2.5 font-mono text-xs">{fmtNum(e.price_end)}</td>
  ),
  pct: (e) => (
    <td
      className={`px-3 py-2.5 font-mono text-xs ${
        (e.pct_change ?? 0) >= 0 ? "text-long" : "text-short"
      }`}
    >
      {fmtPct(e.pct_change)}
    </td>
  ),
  outcome: (e) => (
    <td className="px-3 py-2.5">
      <OutcomeBadge outcome={e.outcome} />
    </td>
  ),
  plan: (e) => (
    <td className="px-3 py-2.5">
      <PlanBadge plan={e.plan_outcome} />
    </td>
  ),
  tp1: (e) => (
    <td className="px-3 py-2.5">
      <FatBadge v={e.hit_tp1 === 1} />
    </td>
  ),
  sl: (e) => (
    <td className="px-3 py-2.5">
      <FatBadge v={e.hit_sl === 1} />
    </td>
  ),
};

function EvaluationsTable({ items }: { items: EvaluationRow[] }) {
  const { t } = useI18n();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [hidden, setHidden] = useState<Set<EvalColId>>(new Set());
  const [filterOpen, setFilterOpen] = useState(false);
  const visibleCols = EVAL_COLUMNS.filter((c) => !hidden.has(c.id));

  if (!items.length) {
    return (
      <p className="px-5 py-4 text-sm text-mut">{t("socrates.emptyEval")}</p>
    );
  }

  function toggleCol(id: EvalColId) {
    setHidden((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="overflow-x-auto md:overflow-x-visible">
      <div className="flex items-center justify-end gap-2 border-b border-line/40 px-4 py-2">
        <div className="relative">
          <button
            type="button"
            onClick={() => setFilterOpen((o) => !o)}
            className="rounded-lg border border-line bg-panel2 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-mut transition-colors hover:border-gold/40 hover:text-gold"
          >
            {t("socrates.columns")}
          </button>
          {filterOpen && (
            <div className="absolute right-0 z-30 mt-1 w-60 rounded-xl border border-line bg-panel p-2 shadow-xl">
              <div className="flex items-center justify-between border-b border-line/50 pb-1.5">
                <span className="text-[11px] uppercase tracking-wider text-dim">
                  {t("socrates.columns")}
                </span>
                <button
                  type="button"
                  onClick={() => setHidden(new Set())}
                  className="text-[11px] font-semibold text-gold hover:underline"
                >
                  {t("socrates.columnsAll")}
                </button>
              </div>
              <div className="mt-1.5 max-h-72 overflow-y-auto">
                {EVAL_COLUMNS.map((c) => (
                  <label
                    key={c.id}
                    className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm text-txt hover:bg-panel2"
                  >
                    <input
                      type="checkbox"
                      checked={!hidden.has(c.id)}
                      onChange={() => toggleCol(c.id)}
                      className="h-4 w-4 accent-gold"
                    />
                    {t(c.label)}
                  </label>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
      <table className="w-full min-w-[900px] text-left text-sm md:min-w-0">
        <thead>
          <tr className="border-b border-line/60 text-xs uppercase tracking-wider text-dim">
            {visibleCols.map((c) => (
              <th
                key={c.id}
                className={`py-2.5 font-medium ${c.id === "time" ? "px-4" : "px-3"}`}
              >
                {t(c.label)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {items.map((e) => {
            const isOpen = expandedId === e.id_forecast;
            return (
              <Fragment key={e.id_forecast}>
                <tr
                  className={`cursor-pointer border-b border-line/30 last:border-b-0 transition-colors ${
                    isOpen ? "bg-panel2/60" : "hover:bg-panel2/30"
                  }`}
                  onClick={() => setExpandedId(isOpen ? null : e.id_forecast)}
                >
                  {visibleCols.map((c) => (
                    <Fragment key={c.id}>{CELL_RENDERERS[c.id](e, isOpen, t)}</Fragment>
                  ))}
                </tr>
                {isOpen && (
                  <tr className="bg-panel2/40">
                    <td colSpan={visibleCols.length} className="px-5 py-4">
                      <div className="grid gap-4 lg:grid-cols-2">
                        <div className="rounded-lg border border-line/60 bg-panel px-4 py-3">
                          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-dim">
                            {t("socrates.expandDetails")}
                          </div>
                          <dl className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs">
                            <dt className="text-mut">{t("socrates.expandHorizon")}</dt>
                            <dd className="font-mono">{e.horizon_h != null ? `${e.horizon_h}h` : "—"}</dd>
                            <dt className="text-mut">{t("socrates.expandActual")}</dt>
                            <dd>
                              <DirectionBadge direction={e.actual_direction ?? undefined} />
                            </dd>
                            <dt className="text-mut">{t("socrates.expandFav")}</dt>
                            <dd className="font-mono text-long">{fmtPct(e.max_favorable)}</dd>
                            <dt className="text-mut">{t("socrates.expandAdv")}</dt>
                            <dd className="font-mono text-short">{fmtPct(e.max_adverse)}</dd>
                            <dt className="text-mut">{t("socrates.expandData")}</dt>
                            <dd className="font-mono">{e.data_quality || "—"}</dd>
                            <dt className="text-mut">{t("socrates.expandEval")}</dt>
                            <dd className="font-mono">{e.eval_time || "—"}</dd>
                          </dl>
                        </div>
                        <div className="space-y-2">
                          <div className="text-xs font-semibold uppercase tracking-wider text-dim">
                            {t("socrates.expandAnalysts")}
                          </div>
                          {e.analysts && e.analysts.length > 0 ? (
                            <div className="grid gap-2 sm:grid-cols-2">
                              {e.analysts.map((a) => (
                                <div
                                  key={a.analyst}
                                  className="rounded-lg border border-line/60 bg-panel px-3 py-2"
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="flex items-center gap-1.5">
                                      <span className="font-mono text-xs font-semibold text-txt">
                                        {t(`agent.${a.analyst}`, { name: a.analyst })}
                                      </span>
                                      <OutcomeBadge outcome={a.outcome ?? undefined} />
                                    </span>
                                    <DirectionBadge direction={a.direction ?? undefined} />
                                  </div>
                                  <div className="mt-1 grid grid-cols-3 gap-1 font-mono text-[11px] text-mut">
                                    <span title={t("socrates.colProb")}>
                                      ↑{a.probability_up != null ? `${a.probability_up.toFixed(0)}%` : "—"}
                                    </span>
                                    <span title={t("socrates.expandProbDown")}>
                                      ↓{a.probability_down != null ? `${a.probability_down.toFixed(0)}%` : "—"}
                                    </span>
                                    <span title={t("socrates.colConf")}>
                                      {a.confidence != null ? `${a.confidence.toFixed(0)}%` : "—"}
                                    </span>
                                  </div>
                                  <div className="mt-1 flex items-center justify-between">
                                    <QualityBadge quality={a.signal_quality ?? undefined} />
                                    <span className="font-mono text-[10px] text-dim">
                                      {a.timestamp_msk || "—"}
                                    </span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <p className="text-xs text-mut">{t("socrates.expandEmpty")}</p>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function sectionValue(
  engine: Record<string, unknown> | null | undefined,
  section: string,
): Record<string, unknown> | null {
  if (!engine || !Array.isArray(engine.sections)) return null;
  const s = engine.sections.find((x: { section: string }) => x.section === section);
  if (!s || !Array.isArray(s.indicators) || !s.indicators.length) return null;
  return (s.indicators[0].value as Record<string, unknown>) || null;
}

function LearningCard({ rec }: { rec: SocratesLearning }) {
  const { t } = useI18n();
  const engine = (rec.engine_json || undefined) as
    | Record<string, unknown>
    | undefined;
  const acc = sectionValue(engine, "accuracy");
  const cal = sectionValue(engine, "calibration");
  const trend = sectionValue(engine, "trend");
  const ai = (rec.ai_json || undefined) as
    | { verdict?: string; lessons?: unknown[] } | null
    | undefined;

  return (
    <div className="border-b border-line/30 px-5 py-4 last:border-b-0">
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-mono text-xs text-dim">{rec.timestamp_msk || "—"}</span>
        <span className="rounded-lg border border-line bg-panel2 px-2.5 py-1 font-mono text-sm font-semibold text-txt">
          {t("socrates.accuracy")}:{" "}
          {acc && typeof acc.hit_rate === "number"
            ? `${(acc.hit_rate * 100).toFixed(0)}%`
            : "—"}
        </span>
        <span className="text-xs text-mut">
          {t("socrates.hits", {
            hit: rec.count_hit ?? 0,
            miss: rec.count_miss ?? 0,
            total: rec.count_total ?? 0,
          })}
        </span>
        {rec.requesters && Object.keys(rec.requesters).length > 0 && (
          <span className="text-xs text-mut">
            {t("socrates.requesters")}:{" "}
            {Object.entries(rec.requesters)
              .map(([user, count]) => `${user} ×${count}`)
              .join(", ")}
          </span>
        )}
        {ai && ai.verdict && (
          <span className="rounded-md border border-vio/40 bg-vio/10 px-2 py-0.5 text-xs font-medium text-vio">
            {String(ai.verdict)}
          </span>
        )}
      </div>
      {(cal || trend) && (
        <div className="mt-3 grid gap-3 text-xs text-mut sm:grid-cols-2">
          {cal && (
            <div className="rounded-lg border border-line/60 bg-panel2/60 px-3 py-2">
              <div className="uppercase tracking-wider text-dim">
                {t("socrates.calibration")}
              </div>
              <div className="mt-1 font-medium text-txt">
                {t("socrates.brier", {
                  b:
                    typeof cal.brier_score === "number"
                      ? cal.brier_score.toFixed(3)
                      : "—",
                })} ·{" "}
                {t("socrates.verdict")}: {String(cal.verdict ?? "—")}
              </div>
            </div>
          )}
          {trend && (
            <div className="rounded-lg border border-line/60 bg-panel2/60 px-3 py-2">
              <div className="uppercase tracking-wider text-dim">
                {t("socrates.trend")}
              </div>
              <div className="mt-1 font-medium text-txt">
                {t("socrates.delta", {
                  d: typeof trend.delta === "number" ? trend.delta.toFixed(1) : "—",
                })}
              </div>
            </div>
          )}
        </div>
      )}
      {ai && ai.lessons && (
        <p className="mt-3 text-sm leading-relaxed text-txt/85">{String(ai.lessons)}</p>
      )}
    </div>
  );
}

export default function SocratesPanel() {
  const { t } = useI18n();
  const [data, setData] = useState<{
    evaluations: EvaluationRow[];
    learning: SocratesLearning[];
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [showInfo, setShowInfo] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.admin.socrates();
        if (!cancelled) setData({ evaluations: res.evaluations, learning: res.learning });
      } catch (err) {
        if (!cancelled && err instanceof ApiError) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-4 p-5">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (error) {
    return <p className="px-5 py-4 text-sm text-danger">{error}</p>;
  }

  const counts =
    data?.evaluations.reduce(
      (acc, e) => {
        if (e.outcome === "hit") acc.hit++;
        else if (e.outcome === "miss") acc.miss++;
        else acc.insufficient++;
        return acc;
      },
      { hit: 0, miss: 0, insufficient: 0 },
    ) || { hit: 0, miss: 0, insufficient: 0 };

  return (
    <div>
      <section className="mt-5 rounded-xl border border-line bg-panel">
        <header className="flex flex-wrap items-center gap-3 border-b border-line/60 px-5 py-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-gold">
            {t("socrates.evalTitle")}
          </h2>
          <button
            type="button"
            onClick={() => setShowInfo(true)}
            title={t("socrates.info")}
            className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-gold/50 font-mono text-xs font-bold text-gold transition-colors hover:bg-gold/10"
          >
            i
          </button>
          <span className="font-mono text-xs text-dim">
            {data?.evaluations.length ?? 0}
          </span>
          <div className="ml-auto flex gap-4 font-mono text-xs">
            <span className="text-long">HIT {counts.hit}</span>
            <span className="text-short">MISS {counts.miss}</span>
            <span className="text-mut">≈ {counts.insufficient}</span>
          </div>
        </header>
        {showInfo && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
            onClick={() => setShowInfo(false)}
          >
            <div
              className="max-h-[80vh] w-[50vw] overflow-y-auto rounded-2xl border border-line bg-panel p-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-[1.3125rem] font-semibold uppercase tracking-wider text-gold">
                  {t("socrates.info")}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowInfo(false)}
                  aria-label="close"
                  className="rounded-full px-2 text-2xl leading-none text-mut hover:text-txt"
                >
                  ✕
                </button>
              </div>
              <p className="mb-3 text-lg leading-relaxed text-mut">{t("socrates.infoHint")}</p>
              <dl className="space-y-3 text-lg">
                {[
                  ["colTime", "helpTime"],
                  ["colRequester", "helpRequester"],
                  ["colDir", "helpDir"],
                  ["colProb", "helpProb"],
                  ["colConf", "helpConf"],
                  ["colQuality", "helpQuality"],
                  ["colStart", "helpStart"],
                  ["colEnd", "helpEnd"],
                  ["colPct", "helpPct"],
                  ["colOutcome", "helpOutcome"],
                  ["colPlan", "helpPlan"],
                  ["TP1", "helpTP1"],
                  ["SL", "helpSL"],
                ].map(([col, help]) => (
                  <div key={help}>
                    <dt className="font-medium text-txt">
                      <span className="mr-2 rounded border border-line bg-panel2 px-1.5 py-0.5 font-mono text-sm text-gold">
                        {col.startsWith("col") ? t(`socrates.${col}`) : col}
                      </span>
                    </dt>
                    <dd className="mt-0.5 pl-1 leading-relaxed text-mut">
                      {t(`socrates.${help}`)}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        )}
        <EvaluationsTable items={data?.evaluations || []} />
      </section>

      <section className="mt-5 rounded-xl border border-line bg-panel">
        <header className="flex flex-wrap items-center gap-3 border-b border-line/60 px-5 py-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-gold">
            {t("socrates.learningTitle")}
          </h2>
          <span className="font-mono text-xs text-dim">{data?.learning.length ?? 0}</span>
        </header>
        {data?.learning.length ? (
          <div className="divide-y divide-line/40">
            {data.learning.map((rec) => (
              <LearningCard key={rec.id} rec={rec} />
            ))}
          </div>
        ) : (
          <p className="px-5 py-4 text-sm text-mut">{t("socrates.emptyLearning")}</p>
        )}
      </section>
    </div>
  );
}