"use client";

import { useState, type ReactNode } from "react";
import type { Direction } from "@/lib/types";
import { useI18n } from "@/lib/i18n";

export const DIRECTION_META: Record<
  Direction,
  { labelKey: string; cls: string; dot: string }
> = {
  up: {
    labelKey: "dir.up",
    cls: "text-long border-long/40 bg-long/10",
    dot: "bg-long",
  },
  down: {
    labelKey: "dir.down",
    cls: "text-short border-short/40 bg-short/10",
    dot: "bg-short",
  },
  neutral: {
    labelKey: "dir.neutral",
    cls: "text-neu border-neu/40 bg-neu/10",
    dot: "bg-neu",
  },
};

export function DirectionBadge({
  direction,
  big = false,
}: {
  direction: Direction | undefined;
  big?: boolean;
}) {
  const { t } = useI18n();
  const meta = DIRECTION_META[direction ?? "neutral"];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border font-mono font-semibold tracking-wider ${
        big ? "px-3 py-1.5 text-base" : "px-2 py-0.5 text-xs"
      } ${meta.cls}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {t(meta.labelKey)}
    </span>
  );
}

export function QualityBadge({ quality }: { quality: string | undefined }) {
  const { t } = useI18n();
  if (!quality) return null;
  const map: Record<string, string> = {
    strong: "text-long border-long/40 bg-long/10",
    moderate: "text-gold border-gold/40 bg-gold/10",
    mixed: "text-warn border-warn/40 bg-warn/10",
    weak: "text-short border-short/40 bg-short/10",
  };
  const cls = map[quality] || "text-mut border-line bg-panel2";
  return (
    <span
      className={`rounded-md border px-2 py-0.5 text-xs font-medium ${cls}`}
    >
      {t(`quality.${quality}`)}
    </span>
  );
}

export function Expand({
  title,
  defaultOpen = false,
  accent,
  children,
}: {
  title: string;
  defaultOpen?: boolean;
  accent?: "gold" | "vio" | "none";
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const color =
    accent === "gold"
      ? "text-gold"
      : accent === "vio"
        ? "text-vio"
        : "text-mut";
  return (
    <div className="border-b border-line/60 last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-panel2/70"
      >
        <span className={`text-sm font-semibold ${color}`}>{title}</span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden
          className={`text-dim transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        >
          <path
            d="M3 6l5 5 5-5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      {open && (
        <div className="fade-in px-4 pb-4 text-sm leading-relaxed text-txt/90">
          {children}
        </div>
      )}
    </div>
  );
}

export function ErrorBanner({
  error,
  onClose,
}: {
  error: string | null;
  onClose?: () => void;
}) {
  const { t } = useI18n();
  if (!error) return null;
  return (
    <div
      role="alert"
      className="fade-in flex items-start justify-between gap-3 rounded-lg border border-short/40 bg-short/10 px-4 py-3 text-sm text-danger"
    >
      <span className="font-medium">{error}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label={t("common.close")}
          className="rounded p-1 text-danger/70 transition-colors hover:bg-short/10 hover:text-danger"
        >
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden>
            <path
              d="M4 4l8 8M12 4l-8 8"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </button>
      )}
    </div>
  );
}

export function ProbBar({
  up,
  down,
}: {
  up: number;
  down: number;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between font-mono text-sm">
        <span className="text-long">Up {up}%</span>
        <span className="text-short">Down {down}%</span>
      </div>
      <div className="flex h-2 w-full overflow-hidden rounded-full bg-panel3">
        <div
          className="bg-long transition-all duration-500"
          style={{ width: `${up}%` }}
          title={`Up ${up}%`}
        />
        <div
          className="bg-short transition-all duration-500"
          style={{ width: `${down}%` }}
          title={`Down ${down}%`}
        />
      </div>
    </div>
  );
}

export function Stat({ label, value, mono = false }: { label: string; value: ReactNode; mono?: boolean }) {
  return (
    <div className="min-w-0 rounded-lg border border-line/60 bg-panel2/60 px-2 py-2 sm:px-3">
      <div className="truncate text-[11px] uppercase tracking-wider text-dim">{label}</div>
      <div className={`mt-0.5 truncate text-sm font-semibold ${mono ? "font-mono" : ""}`}>
        {value}
      </div>
    </div>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`skeleton rounded-lg ${className}`} aria-hidden />;
}
