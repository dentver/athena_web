export type Direction = "up" | "down" | "neutral";
export type Role = "admin" | "analyst" | "viewer";

export interface User {
  username: string;
  role: Role;
  key_tag?: string | null;
}

export interface TradePlan {
  entry: number;
  tp1: number;
  tp2: number;
  sl: number;
  sl2: number;
  leverage: number;
  timeframe: string;
  risk_reward_tp1: number;
  risk_reward_tp2: number;
  liquidation_approx: number;
  note?: string;
}

export interface UsedLevels {
  support: number | null;
  resistance: number | null;
  poc: number | null;
  vah: number | null;
  val: number | null;
}

export interface ThemisRu {
  summary: string;
  arguments_for: string[];
  arguments_against: string[];
  trade_plan?: { note?: string };
}

export interface ThemisAnswer {
  direction: Direction;
  probability_up: number;
  probability_down: number;
  confidence: number;
  signal_quality: "strong" | "moderate" | "mixed" | "weak" | string;
  horizon: string;
  summary: string;
  arguments_for: string[];
  arguments_against: string[];
  used_levels?: UsedLevels;
  entry?: number;
  stop_loss?: number;
  take_profit?: number;
  trade_plan?: TradePlan;
  provider?: string;
  model?: string;
  ru?: ThemisRu;
}

export interface WeakLink {
  agent: string;
  issue: string;
  severity: "high" | "medium" | "low" | string;
}

export interface HadesRu {
  summary?: string;
  strongest_counter_scenario?: string;
  conditions_for_failure?: string[];
  arguments_for_verdict?: string[];
  arguments_against_verdict?: string[];
  weakest_links?: WeakLink[];
}

export interface HadesAnswer {
  challenge_direction: Direction;
  challenge_probability: number;
  falsification_probability: number;
  robustness: string;
  robustness_score: number;
  confidence_adjustment: number;
  strongest_counter_scenario: string;
  conditions_for_failure: string[];
  weakest_links: WeakLink[];
  arguments_for_verdict: string[];
  arguments_against_verdict: string[];
  summary: string;
  horizon: string;
  provider?: string;
  model?: string;
  ru?: HadesRu;
}

export interface AnalystAnswer {
  direction: Direction;
  probability_up: number;
  probability_down: number;
  confidence: number;
  signal_quality?: string;
  horizon?: string;
  summary: string;
  arguments_for: string[];
  arguments_against: string[];
  used_levels?: unknown;
  entry?: number;
  stop_loss?: number;
  take_profit?: number;
  provider?: string;
  model?: string;
  ru?: {
    summary?: string;
    arguments_for?: string[];
    arguments_against?: string[];
  } | null;
}

export interface AnalystEntry {
  id?: string;
  timestamp_msk: string;
  engine_json: unknown;
  ai_json: AnalystAnswer | null;
}

export interface RunStep {
  name: string;
  ok?: boolean;
  phase?: string;
  duration_s?: number;
  attempts?: number;
}

export interface Answers {
  themis: ThemisAnswer | null;
  hades: HadesAnswer | null;
}

export interface RunState {
  ok: boolean;
  run_id: string;
  status: "running" | "done" | "error";
  started?: string;
  finished?: string;
  current: string | null;
  steps: Record<string, RunStep>;
  total?: number;
  answers?: Answers;
  failed?: string[];
  error?: string;
  user?: { username: string };
}

export interface StatusOverview {
  ok: boolean;
  active: RunState | null;
  last: RunState | null;
}

export interface AdminUser {
  id: number;
  username: string;
  role: Role;
  active: number;
  created_at: string;
  key_id: number | null;
  key_name: string | null;
  key_created: string | null;
  last_used: string | null;
  revoked: number | null;
}

export interface LogRow {
  id: number;
  user_id: number | null;
  username: string | null;
  endpoint: string | null;
  params: string | null;
  status: number | null;
  created_at: string;
}

export interface AnalystSnapshot {
  analyst: string;
  timestamp_msk: string | null;
  direction: Direction | null;
  probability_up: number | null;
  probability_down: number | null;
  confidence: number | null;
  signal_quality: string | null;
  outcome?: string | null;
}

export interface EvaluationRow {
  id_forecast: string;
  forecast_table: string | null;
  forecast_id: string | null;
  forecast_time: string | null;
  horizon_h: number | null;
  direction: Direction | null;
  probability_up: number | null;
  confidence: number | null;
  signal_quality: string | null;
  price_start: number | null;
  price_end: number | null;
  pct_change: number | null;
  actual_direction: Direction | null;
  outcome: string | null;
  hit_tp1: number | null;
  hit_sl: number | null;
  plan_outcome: string | null;
  max_favorable: number | null;
  max_adverse: number | null;
  data_quality: string | null;
  reasons: unknown;
  ai_json: unknown;
  eval_time: string | null;
  engine_json: unknown;
  run_id: string | null;
  username: string | null;
  requested_at: string | null;
  analysts?: AnalystSnapshot[] | null;
}

export interface SocratesLearning {
  id: string;
  symbol: string | null;
  timestamp_msk: string | null;
  count_total: number | null;
  count_hit: number | null;
  count_miss: number | null;
  hit_rate: number | null;
  engine_json: unknown;
  ai_json: unknown;
  report_path: string | null;
  requesters?: Record<string, number> | null;
}

export interface SocratesData {
  ok: boolean;
  evaluations: EvaluationRow[];
  learning: SocratesLearning[];
}