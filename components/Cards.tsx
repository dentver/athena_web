"use client";

import type { Answers, AnalystEntry } from "@/lib/types";
import PlanScale from "./PlanScale";
import Analysts from "./Analysts";
import {
  DirectionBadge,
  Expand,
  ProbBar,
  QualityBadge,
  Stat,
} from "./ui";
import { useI18n } from "@/lib/i18n";

function fmtPrice(p: number | undefined) {
  return p != null ? p.toLocaleString("ru-RU", { maximumFractionDigits: 2 }) : "—";
}

function LevelRow({
  label,
  value,
  color,
}: {
  label: string;
  value: number | null | undefined;
  color: string;
}) {
  return (
    <div className="flex items-center justify-between border-b border-line/40 py-1.5 last:border-b-0">
      <span className="text-xs uppercase tracking-wider text-dim">{label}</span>
      <span className={`font-mono text-sm ${value != null ? color : "text-dim"}`}>
        {fmtPrice(value ?? undefined)}
      </span>
    </div>
  );
}

function CardShell({
  title,
  subtitle,
  accent,
  children,
}: {
  title: string;
  subtitle: string;
  accent: "gold" | "vio";
  children: React.ReactNode;
}) {
  const accentCls =
    accent === "gold" ? "border-gold/25" : "border-vio/25";
  const titleCls = accent === "gold" ? "text-gold" : "text-vio";
  return (
    <section
      className={`fade-in rounded-xl border bg-panel ${accentCls} overflow-hidden`}
    >
      <header className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-line/60 px-4 py-3.5 sm:px-5 sm:py-4">
        <h2 className={`text-lg font-bold tracking-wide ${titleCls}`}>{title}</h2>
        <span className="text-xs text-dim">{subtitle}</span>
      </header>
      <div className="divide-y divide-line/40">{children}</div>
    </section>
  );
}

export function ThemisCard({
  answer,
  analysts,
  analystsLoading,
}: {
  answer: Answers["themis"];
  analysts: Record<string, AnalystEntry> | null;
  analystsLoading: boolean;
}) {
  const { t, lang } = useI18n();
  if (!answer) return null;
  const ru = lang === "ru" && answer.ru ? answer.ru : null;
  const plan = answer.trade_plan;
  const planNote = ru?.trade_plan?.note ?? plan?.note;
  const lv = answer.used_levels;
  const summary = ru?.summary ?? answer.summary;
  const argsFor = ru?.arguments_for ?? answer.arguments_for;
  const argsAgainst = ru?.arguments_against ?? answer.arguments_against;

  return (
    <CardShell title={t("themis.title")} subtitle={t("themis.subtitle")} accent="gold">
      <div className="space-y-4 px-4 py-4 sm:px-5">
        <div className="flex flex-wrap items-center gap-3">
          <DirectionBadge direction={answer.direction} big />
          <QualityBadge quality={answer.signal_quality} />
          <span className="ml-auto font-mono text-sm text-mut">
            {answer.horizon}
          </span>
        </div>
        <ProbBar up={answer.probability_up} down={answer.probability_down} />
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          <Stat label={t("themis.confidence")} value={`${answer.confidence}%`} mono />
          <Stat label={t("themis.entry")} value={fmtPrice(answer.entry)} mono />
          <Stat label={t("themis.sl")} value={fmtPrice(answer.stop_loss)} mono />
        </div>
      </div>

      <Expand title={t("themis.summary")} accent="gold" defaultOpen>
        <p className="leading-relaxed">{summary}</p>
      </Expand>

      <Expand title={t("themis.for")} accent="gold">
        <ul className="space-y-2">
          {argsFor.map((a, i) => (
            <li key={i} className="flex gap-2">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-long" />
              {a}
            </li>
          ))}
        </ul>
      </Expand>

      <Expand title={t("themis.against")} accent="gold">
        <ul className="space-y-2">
          {argsAgainst.map((a, i) => (
            <li key={i} className="flex gap-2">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-short" />
              {a}
            </li>
          ))}
        </ul>
      </Expand>

      {lv && (
        <Expand title={t("themis.levels")} accent="gold">
          <div>
            <LevelRow label={t("level.resistance")} value={lv.resistance} color="text-short" />
            <LevelRow label={t("level.poc")} value={lv.poc} color="text-gold" />
            <LevelRow label={t("level.support")} value={lv.support} color="text-long" />
            <LevelRow label={t("level.vah")} value={lv.vah} color="text-mut" />
            <LevelRow label={t("level.val")} value={lv.val} color="text-mut" />
          </div>
        </Expand>
      )}

      <Expand title={t("themis.plan")} accent="gold" defaultOpen={Boolean(plan)}>
        {plan ? (
          <div className="space-y-3">
            <PlanScale
              entry={plan.entry}
              sl={plan.sl}
              sl2={plan.sl2}
              tp1={plan.tp1}
              tp2={plan.tp2}
              liquidation={plan.liquidation_approx}
            />
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
              <Stat label={t("plan.leverage")} value={`×${plan.leverage}`} mono />
              <Stat label={t("plan.timeframe")} value={plan.timeframe} mono />
              <Stat label={t("plan.rr1")} value={plan.risk_reward_tp1?.toFixed(2)} mono />
              <Stat label={t("plan.rr2")} value={plan.risk_reward_tp2?.toFixed(2)} mono />
            </div>
            {planNote && (
              <p className="rounded-md border border-warn/30 bg-warn/10 px-3 py-2 text-xs text-warn">
                {planNote}
              </p>
            )}
          </div>
        ) : (
          <p className="text-mut">{t("themis.noPlan")}</p>
        )}
      </Expand>

      <Expand title={t("themis.why")} accent="gold" defaultOpen>
        <Analysts analysts={analysts} loading={analystsLoading} />
      </Expand>

      {(answer.provider || answer.model) && (
        <p className="px-4 py-2 font-mono text-[11px] text-dim">
          {answer.provider && t("themis.provider", { p: answer.provider })}
          {answer.provider && answer.model ? " · " : ""}
          {answer.model}
        </p>
      )}
    </CardShell>
  );
}

export function HadesCard({ answer }: { answer: Answers["hades"] }) {
  const { t, lang } = useI18n();
  if (!answer) return null;
  const ru = lang === "ru" && answer.ru ? answer.ru : null;
  const summary = ru?.summary ?? answer.summary;
  const counter = ru?.strongest_counter_scenario ?? answer.strongest_counter_scenario;
  const conditions = ru?.conditions_for_failure ?? answer.conditions_for_failure;
  const weakLinks = ru?.weakest_links ?? answer.weakest_links;
  const forList = ru?.arguments_for_verdict ?? answer.arguments_for_verdict;
  const againstList = ru?.arguments_against_verdict ?? answer.arguments_against_verdict;
  const sevColor: Record<string, string> = {
    high: "text-short",
    medium: "text-warn",
    low: "text-mut",
  };
  return (
    <CardShell title={t("hades.title")} subtitle={t("hades.subtitle")} accent="vio">
      <div className="space-y-4 px-4 py-4 sm:px-5">
        <div className="flex flex-wrap items-center gap-3">
          <DirectionBadge direction={answer.challenge_direction} big />
          <span className="font-mono text-sm text-mut">
            {t("hades.challenge", { p: answer.challenge_probability })}
          </span>
          <span className="ml-auto font-mono text-sm text-mut">
            {answer.horizon}
          </span>
        </div>
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          <Stat
            label={t("hades.robustness")}
            value={`${answer.robustness_score}/100`}
            mono
          />
          <Stat
            label={t("hades.falsification")}
            value={`${answer.falsification_probability}%`}
            mono
          />
          <Stat
            label={t("hades.adjustment")}
            value={`${answer.confidence_adjustment > 0 ? "+" : ""}${answer.confidence_adjustment}`}
            mono
          />
        </div>
      </div>

      <Expand title={t("hades.summary")} accent="vio" defaultOpen>
        <p className="leading-relaxed">{summary}</p>
      </Expand>

      <Expand title={t("hades.counter")} accent="vio">
        <p className="leading-relaxed">{counter}</p>
      </Expand>

      <Expand title={t("hades.conditions")} accent="vio">
        <ul className="space-y-2">
          {conditions?.map((c, i) => (
            <li key={i} className="flex gap-2">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-short" />
              {c}
            </li>
          ))}
        </ul>
      </Expand>

      <Expand title={t("hades.weaklinks")} accent="vio">
        <ul className="space-y-2">
          {weakLinks?.map((w, i) => (
            <li key={i} className="rounded-md border border-line/60 bg-panel2/60 px-3 py-2">
              <span className="flex items-center gap-2 text-sm font-semibold">
                <span className={`uppercase ${sevColor[w.severity] || "text-mut"}`}>
                  {t(`severity.${w.severity}`)}
                </span>
                <span className="text-txt">{w.agent}</span>
              </span>
              <p className="mt-1 text-sm text-txt/80">{w.issue}</p>
            </li>
          ))}
        </ul>
      </Expand>

      <Expand title={t("hades.for")} accent="vio">
        <ul className="space-y-2">
          {forList?.map((a, i) => (
            <li key={i} className="flex gap-2">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-long" />
              {a}
            </li>
          ))}
        </ul>
      </Expand>

      <Expand title={t("hades.against")} accent="vio">
        <ul className="space-y-2">
          {againstList?.map((a, i) => (
            <li key={i} className="flex gap-2">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-short" />
              {a}
            </li>
          ))}
        </ul>
      </Expand>

      {(answer.provider || answer.model) && (
        <p className="px-4 py-2 font-mono text-[11px] text-dim">
          {answer.provider && t("themis.provider", { p: answer.provider })}
          {answer.provider && answer.model ? " · " : ""}
          {answer.model}
        </p>
      )}
    </CardShell>
  );
}
