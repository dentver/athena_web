"use client";

import { useI18n } from "@/lib/i18n";

interface Row {
  key: string;
  label: string;
  price: number | undefined;
  kind: "entry" | "sl" | "sl2" | "tp" | "liq";
}

export default function PlanScale({
  entry,
  sl,
  sl2,
  tp1,
  tp2,
  liquidation,
}: {
  entry: number | undefined;
  sl: number | undefined;
  sl2?: number | undefined;
  tp1: number | undefined;
  tp2: number | undefined;
  liquidation: number | undefined;
}) {
  const { t } = useI18n();

  const rows: Row[] = (
    [
      { key: "entry", label: t("plan.entry"), price: entry, kind: "entry" },
      { key: "sl", label: t("plan.sl"), price: sl, kind: "sl" },
      { key: "sl2", label: t("plan.sl2"), price: sl2, kind: "sl2" },
      { key: "tp1", label: t("plan.tp1"), price: tp1, kind: "tp" },
      { key: "tp2", label: t("plan.tp2"), price: tp2, kind: "tp" },
      { key: "liq", label: t("plan.liquidation"), price: liquidation, kind: "liq" },
    ] as Row[]
  ).filter((r) => typeof r.price === "number");

  if (rows.length === 0) return null;

  return (
    <div className="overflow-hidden rounded-lg border border-line/70">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-line/70 bg-panel2/80 text-left text-[11px] uppercase tracking-wider text-dim">
            <th className="px-3 py-2 font-medium">{t("plan.level")}</th>
            <th className="px-3 py-2 text-right font-medium">{t("plan.price")}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line/40">
          {rows.map((r) => (
            <tr key={r.key} className={`${COLOR_BG[r.kind]}`}>
              <td className="px-3 py-1.5 font-medium text-mut">{r.label}</td>
              <td className={`px-3 py-1.5 text-right font-mono ${COLOR_TXT[r.kind]}`}>
                {r.price!.toLocaleString("ru-RU", { maximumFractionDigits: 2 })}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const COLOR_BG: Record<Row["kind"], string> = {
  tp: "bg-long/5",
  sl: "bg-short/5",
  sl2: "bg-panel2/30",
  entry: "bg-gold/5",
  liq: "bg-warn/5",
};

const COLOR_TXT: Record<Row["kind"], string> = {
  tp: "text-long",
  sl: "text-short",
  sl2: "text-mut",
  entry: "text-gold",
  liq: "text-warn",
};