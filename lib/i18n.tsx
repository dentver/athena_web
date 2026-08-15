"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";

export type Lang = "ru" | "en";

const STORAGE_KEY = "athena:lang";

type Dict = Record<string, string>;

const ru: Dict = {
  "brand.subtitle": "консенсус-прогноз BTCUSDT · вердикт и рецензия",

  "nav.users": "Консоль администратора",
  "nav.logout": "Выйти",

  "form.coin": "Монета",
  "form.horizon": "Горизонт",
  "form.leverage": "Плечо",
  "form.run": "Создать прогноз",
  "form.running": "Выполняется…",
  "form.starting": "Запускаю…",
  "form.viewerHint":
    "Роль viewer: можно просматривать результаты, но запуск прогнозов недоступен.",
  "horizon.1": "1 час",
  "horizon.2": "2 часа",
  "horizon.4": "4 часа",
  "horizon.6": "6 часов",
  "horizon.12": "12 часов",
  "horizon.24": "24 часа",

  "run.error.status": "Не удалось получить статус прогона",
  "run.error.other": "Уже идёт другой прогон на сервере",
  "run.error.connect": "Уже идёт другой прогон (не удалось подключиться к нему)",
  "run.error.role": "Вашей роли недостаточно для запуска прогноза",
  "run.error.start": "Не удалось запустить прогноз",
  "run.error.done":
    "Прогноз готов, но часть шагов не удалась: {failed}",
  "run.error.network":
    "Сервер Афины недоступен (проверьте, запущен ли python main.py --server)",

  "results.latest": "Последний прогноз",
  "results.cache": "кэш",
  "results.empty": "Прогнозов пока нет — нажмите «Создать прогноз»",
  "results.started": "старт {time}",
  "results.finished": "готово {time}",

  "login.title": "Вход",
  "login.key": "Ключ доступа",
  "login.placeholder": "Вставьте ключ, выданный админом",
  "login.remember": "Запомнить меня",
  "login.button": "Войти",
  "login.checking": "Проверяю…",
  "login.error.badkey": "Неверный ключ доступа",
  "login.error.toomany": "Слишком много попыток. Подождите 5 минут.",
  "login.error.network": "Не удалось подключиться к серверу",

  "themis.title": "ФЕМИДА",
  "themis.subtitle": "судья · консенсус L2",
  "themis.confidence": "Уверенность",
  "themis.entry": "Вход",
  "themis.sl": "Уровень инвалидации (SL)",
  "themis.summary": "Итоговый вывод",
  "themis.for": "Аргументы за",
  "themis.against": "Аргументы против",
  "themis.levels": "Ключевые уровни",
  "themis.plan": "Торговый план",
  "themis.noPlan": "Торговый план не сформирован",
  "themis.leverage": "Плечо",
  "themis.timeframe": "Таймфрейм",
  "themis.why": "Почему так решили аналитики",
  "themis.provider": "provider {p}",
  "level.resistance": "Сопротивление",
  "level.support": "Поддержка",
  "level.poc": "POC",
  "level.vah": "VAH",
  "level.val": "VAL",
  "plan.note": "Примечание",

  "plan.entry": "Вход",
  "plan.sl": "SL",
  "plan.sl2": "SL2 (безубыток)",
  "plan.tp1": "TP1",
  "plan.tp2": "TP2",
  "plan.liquidation": "Ликвидация",
  "plan.leverage": "Плечо",
  "plan.timeframe": "Таймфрейм",
  "plan.rr1": "R/R TP1",
  "plan.rr2": "R/R TP2",
  "plan.price": "Цена",
  "plan.level": "Уровень",

  "hades.title": "АИД",
  "hades.subtitle": "адвокат дьявола · рецензия",
  "hades.challenge": "{p}% против вердикта",
  "hades.robustness": "Устойчивость вердикта",
  "hades.falsification": "Вероятность провала",
  "hades.adjustment": "Коррекция уверенности",
  "hades.summary": "Итог рецензии",
  "hades.counter": "Главный контрарный сценарий",
  "hades.conditions": "Условия фальсификации вердикта",
  "hades.weaklinks": "Слабые звенья",
  "hades.for": "Аргументы за вердикт",
  "hades.against": "Аргументы против вердикта",
  "severity.high": "высокая",
  "severity.medium": "средняя",
  "severity.low": "низкая",

  "dir.up": "LONG",
  "dir.down": "SHORT",
  "dir.neutral": "НЕЙТРАЛЬНО",
  "quality.strong": "сильный",
  "quality.moderate": "умеренный",
  "quality.mixed": "смешанный",
  "quality.weak": "слабый",

  "analysts.empty": "Ответы аналитиков ещё не записаны в БД",
  "analysts.unavailable": "Ответ аналитика недоступен (ai_json пуст). Время записи: {time}",
  "analysts.confidence": "уверенность {c}%",
  "analysts.horizon": "Горизонт: {h}",
  "analysts.for": "За",
  "analysts.against": "Против",
  "analysts.entry": "вход",
  "analysts.provider": "price {p} · provider {pr}",
  "analysts.timeframes": " · tf {tf}",

  "progress.thinking": "Афина думает… {done}/{total} шагов",
  "progress.started": "старт {time}",
  "progress.ok": "ок",
  "progress.fail": "сбой",
  "progress.current": "шаг: {name}",
  "step.snapshot": "Гермес · снапшот",
  "step.news": "Журналист · новости",
  "step.ares": "Арес",
  "step.poseidon": "Посейдон",
  "step.midas": "Мидас",
  "step.glass": "Аналитик стакана",
  "step.onchain": "Ончейн",
  "step.journalist": "Журналист · L2",
  "step.themis": "Фемида · вердикт",
  "step.hades": "Аид · рецензия",
  "step.generic": "{name}",

  "agent.ares": "Арес",
  "agent.poseidon": "Посейдон",
  "agent.midas": "Мидас",
  "agent.glass": "Аналитик стакана",
  "agent.onchain": "Ончейн",
  "agent.journalist": "Журналист",

  "admin.title": "управление пользователями",
  "admin.access": "Для доступа нужна роль admin.",
  "admin.home": "На главную",
  "admin.newUser": "Новый пользователь",
  "admin.username": "Имя пользователя",
  "admin.role": "Роль",
  "admin.keyName": "Имя ключа (необязательно)",
  "admin.usernamePh": "например: sasha",
  "admin.keyNamePh": "рабочий ПК",
  "admin.create": "Создать",
  "admin.usersTitle": "Пользователи и ключи",
  "admin.colUser": "Пользователь",
  "admin.colRole": "Роль",
  "admin.colStatus": "Статус",
  "admin.colKeys": "Ключи",
  "admin.colActions": "Действия",
  "admin.created": "создан {time}",
  "admin.active": "активен",
  "admin.inactive": "отключён",
  "admin.keyLabel": "ключ #{id}",
  "admin.lastUsed": "посл. {time}",
  "admin.neverUsed": "не использовался",
  "admin.revoked": "отозван",
  "admin.revoke": "отозвать",
  "admin.addKey": "+ ключ",
  "admin.logs": "Журнал запросов",
  "admin.logTime": "Время",
  "admin.logWho": "Кто",
  "admin.logEndpoint": "Эндпоинт",
  "admin.logCode": "Код",
  "admin.logParams": "Параметры",
  "admin.modalTitle": "Ключ для {user}",
  "admin.modalText":
    "Ключ показывается один раз — сохраните и передайте пользователю. В БД хранится только его хэш, восстановить ключ невозможно.",
  "admin.copy": "Копировать",
  "admin.close": "Закрыть",
  "admin.newKeyTitle": "Новый ключ для {user}",
  "admin.tabUsers": "Пользователи",
  "admin.tabSocrates": "Проверки",

  "socrates.evalTitle": "Проверки Кроноса (точность прогнозов)",
  "socrates.learningTitle": "Выводы Сократа (обучение на проверках)",
  "socrates.emptyEval": "Проверок пока нет — таблица cronos_evaluation пуста",
  "socrates.emptyLearning": "Прогонов обучения ещё не было",
  "socrates.colTime": "Время прогноза",
  "socrates.colRequester": "Заказчик",
  "socrates.requesters": "запросы",
  "socrates.colDir": "Направление",
  "socrates.colProb": "Вероятность",
  "socrates.colConf": "Уверенность",
  "socrates.colQuality": "Качество",
  "socrates.colStart": "Цена входа",
  "socrates.colEnd": "Цена выхода",
  "socrates.colPct": "Δ%",
  "socrates.colOutcome": "Исход",
  "socrates.colPlan": "План",
  "socrates.accuracy": "Точность",
  "socrates.hits": "{hit} hit / {miss} miss из {total}",
  "socrates.calibration": "Калибровка",
  "socrates.brier": "Brier {b}",
  "socrates.verdict": "вердикт",
  "socrates.trend": "Тренд точности",
  "socrates.delta": "дельта {d} п.п.",
  "socrates.info": "Что означает каждая колонка",
  "socrates.columns": "Фильтр",
  "socrates.columnsAll": "Все",
  "socrates.infoHint": "Кликните строку таблицы, чтобы раскрыть прогнозы всех аналитиков по этому окну.",
  "socrates.helpTime": "Время публикации прогноза Themis.",
  "socrates.helpRequester": "Пользователь, заказавший этот прогноз.",
  "socrates.helpDir": "Направление, которое ожидает Themis: up / down / neutral.",
  "socrates.helpProb": "Вероятность движения вверх (0–100%).",
  "socrates.helpConf": "Уверенность Themis в прогнозе (0–100%).",
  "socrates.helpQuality": "Сила сигнала: strong / moderate / mixed / weak.",
  "socrates.helpStart": "Цена в момент публикации прогноза (вход в сделку).",
  "socrates.helpEnd": "Цена на момент окончания горизонта прогноза.",
  "socrates.helpPct": "Изменение цены за горизонт: (end − start) / start · 100%.",
  "socrates.helpOutcome": "Итог проверки направления: HIT — направление угадано; MISS — не угадано; ≈ — данных мало.",
  "socrates.helpPlan": "Как отработал план сделки: win — TP1 достигнут; stop — сработал стоп-лосс; timeout — уровни не сработали.",
  "socrates.helpTP1": "TP1 — достигал ли уровень тейк-профита в течение горизонта.",
  "socrates.helpSL": "SL — достигал ли уровень стоп-лосса в течение горизонта.",
  "socrates.expandDetails": "Детали прогноза",
  "socrates.expandAnalysts": "Прогнозы всех аналитиков в окне прогона",
  "socrates.expandEmpty": "Прогнозов других аналитиков по этому окну не найдено",
  "socrates.expandHorizon": "Горизонт",
  "socrates.expandActual": "Фактическое направление",
  "socrates.expandFav": "Максимум в пользу",
  "socrates.expandAdv": "Максимум против",
  "socrates.expandData": "Качество данных",
  "socrates.expandEval": "Время оценки",
  "socrates.expandProbDown": "Вниз",

  "common.cancel": "Отмена",
  "common.close": "Закрыть",
};

const en: Dict = {
  "brand.subtitle": "BTCUSDT consensus forecast · verdict and review",

  "nav.users": "Admin console",
  "nav.logout": "Log out",

  "form.coin": "Coin",
  "form.horizon": "Horizon",
  "form.leverage": "Leverage",
  "form.run": "Create forecast",
  "form.running": "Running…",
  "form.starting": "Starting…",
  "form.viewerHint":
    "Viewer role: results are visible, but starting forecasts is not allowed.",
  "horizon.1": "1 hour",
  "horizon.2": "2 hours",
  "horizon.4": "4 hours",
  "horizon.6": "6 hours",
  "horizon.12": "12 hours",
  "horizon.24": "24 hours",

  "run.error.status": "Failed to fetch run status",
  "run.error.other": "Another run is already in progress on the server",
  "run.error.connect": "Another run is in progress (could not attach to it)",
  "run.error.role": "Your role does not allow starting forecasts",
  "run.error.start": "Failed to start the forecast",
  "run.error.done": "Forecast is ready, but some steps failed: {failed}",
  "run.error.network":
    "Athena server is unreachable (check that python main.py --server is running)",

  "results.latest": "Latest forecast",
  "results.cache": "cache",
  "results.empty": "No forecasts yet — click “Create forecast”",
  "results.started": "started {time}",
  "results.finished": "finished {time}",

  "login.title": "Sign in",
  "login.key": "Access key",
  "login.placeholder": "Paste the key issued by your admin",
  "login.remember": "Remember me",
  "login.button": "Sign in",
  "login.checking": "Checking…",
  "login.error.badkey": "Invalid access key",
  "login.error.toomany": "Too many attempts. Wait 5 minutes.",
  "login.error.network": "Could not connect to the server",

  "themis.title": "THEMIS",
  "themis.subtitle": "judge · L2 consensus",
  "themis.confidence": "Confidence",
  "themis.entry": "Entry",
  "themis.sl": "Invalidation level (SL)",
  "themis.summary": "Conclusion",
  "themis.for": "Arguments for",
  "themis.against": "Arguments against",
  "themis.levels": "Key levels",
  "themis.plan": "Trade plan",
  "themis.noPlan": "No trade plan formed",
  "themis.leverage": "Leverage",
  "themis.timeframe": "Timeframe",
  "themis.why": "Why the analysts decided so",
  "themis.provider": "provider {p}",
  "level.resistance": "Resistance",
  "level.support": "Support",
  "level.poc": "POC",
  "level.vah": "VAH",
  "level.val": "VAL",
  "plan.note": "Note",

  "plan.entry": "Entry",
  "plan.sl": "SL",
  "plan.sl2": "SL2 (breakeven)",
  "plan.tp1": "TP1",
  "plan.tp2": "TP2",
  "plan.liquidation": "Liquidation",
  "plan.leverage": "Leverage",
  "plan.timeframe": "Timeframe",
  "plan.rr1": "R/R TP1",
  "plan.rr2": "R/R TP2",
  "plan.price": "Price",
  "plan.level": "Level",

  "hades.title": "HADES",
  "hades.subtitle": "devil's advocate · review",
  "hades.challenge": "{p}% against the verdict",
  "hades.robustness": "Verdict robustness",
  "hades.falsification": "Failure probability",
  "hades.adjustment": "Confidence adjustment",
  "hades.summary": "Review conclusion",
  "hades.counter": "Main counter-scenario",
  "hades.conditions": "Verdict falsification conditions",
  "hades.weaklinks": "Weak links",
  "hades.for": "Arguments for the verdict",
  "hades.against": "Arguments against the verdict",
  "severity.high": "high",
  "severity.medium": "medium",
  "severity.low": "low",

  "dir.up": "LONG",
  "dir.down": "SHORT",
  "dir.neutral": "NEUTRAL",
  "quality.strong": "strong",
  "quality.moderate": "moderate",
  "quality.mixed": "mixed",
  "quality.weak": "weak",

  "analysts.empty": "Analyst answers have not been written to the DB yet",
  "analysts.unavailable":
    "Analyst answer is unavailable (ai_json is empty). Recorded at: {time}",
  "analysts.confidence": "confidence {c}%",
  "analysts.horizon": "Horizon: {h}",
  "analysts.for": "For",
  "analysts.against": "Against",
  "analysts.entry": "entry",
  "analysts.provider": "price {p} · provider {pr}",
  "analysts.timeframes": " · tf {tf}",

  "progress.thinking": "Athena is thinking… {done}/{total} steps",
  "progress.started": "started {time}",
  "progress.ok": "ok",
  "progress.fail": "failed",
  "progress.current": "step: {name}",
  "step.snapshot": "Hermes · snapshot",
  "step.news": "Journalist · news",
  "step.ares": "Ares",
  "step.poseidon": "Poseidon",
  "step.midas": "Midas",
  "step.glass": "Order book analyst",
  "step.onchain": "Onchain",
  "step.journalist": "Journalist · L2",
  "step.themis": "Themis · verdict",
  "step.hades": "Hades · review",
  "step.generic": "{name}",

  "agent.ares": "Ares",
  "agent.poseidon": "Poseidon",
  "agent.midas": "Midas",
  "agent.glass": "Order book analyst",
  "agent.onchain": "Onchain",
  "agent.journalist": "Journalist",

  "admin.title": "user management",
  "admin.access": "Admin role is required for access.",
  "admin.home": "Back to home",
  "admin.newUser": "New user",
  "admin.username": "Username",
  "admin.role": "Role",
  "admin.keyName": "Key name (optional)",
  "admin.usernamePh": "e.g. sasha",
  "admin.keyNamePh": "work PC",
  "admin.create": "Create",
  "admin.usersTitle": "Users and keys",
  "admin.colUser": "User",
  "admin.colRole": "Role",
  "admin.colStatus": "Status",
  "admin.colKeys": "Keys",
  "admin.colActions": "Actions",
  "admin.created": "created {time}",
  "admin.active": "active",
  "admin.inactive": "disabled",
  "admin.keyLabel": "key #{id}",
  "admin.lastUsed": "last {time}",
  "admin.neverUsed": "never used",
  "admin.revoked": "revoked",
  "admin.revoke": "revoke",
  "admin.addKey": "+ key",
  "admin.logs": "Request log",
  "admin.logTime": "Time",
  "admin.logWho": "Who",
  "admin.logEndpoint": "Endpoint",
  "admin.logCode": "Code",
  "admin.logParams": "Params",
  "admin.modalTitle": "Key for {user}",
  "admin.modalText":
    "The key is shown only once — save it and give it to the user. Only its hash is stored in the DB; the key cannot be recovered.",
  "admin.copy": "Copy",
  "admin.close": "Close",
  "admin.newKeyTitle": "New key for {user}",
  "admin.tabUsers": "Users",
  "admin.tabSocrates": "Checks",

  "socrates.evalTitle": "Cronos checks (forecast accuracy)",
  "socrates.learningTitle": "Socrates verdicts (learning on checks)",
  "socrates.emptyEval": "No checks yet — cronos_evaluation table is empty",
  "socrates.emptyLearning": "No learning runs yet",
  "socrates.colTime": "Forecast time",
  "socrates.colRequester": "Requested by",
  "socrates.requesters": "requests",
  "socrates.colDir": "Direction",
  "socrates.colProb": "Probability",
  "socrates.colConf": "Confidence",
  "socrates.colQuality": "Quality",
  "socrates.colStart": "Entry price",
  "socrates.colEnd": "Exit price",
  "socrates.colPct": "Δ%",
  "socrates.colOutcome": "Outcome",
  "socrates.colPlan": "Plan",
  "socrates.accuracy": "Accuracy",
  "socrates.hits": "{hit} hit / {miss} miss of {total}",
  "socrates.calibration": "Calibration",
  "socrates.brier": "Brier {b}",
  "socrates.verdict": "verdict",
  "socrates.trend": "Accuracy trend",
  "socrates.delta": "delta {d} pp",
  "socrates.info": "What each column means",
  "socrates.columns": "Filter",
  "socrates.columnsAll": "All",
  "socrates.infoHint": "Click a table row to unfold forecasts of all analysts for that window.",
  "socrates.helpTime": "When the Themis forecast was published.",
  "socrates.helpRequester": "User who requested this forecast.",
  "socrates.helpDir": "Direction Themis expects: up / down / neutral.",
  "socrates.helpProb": "Probability of upward move (0–100%).",
  "socrates.helpConf": "Themis confidence in the forecast (0–100%).",
  "socrates.helpQuality": "Signal strength: strong / moderate / mixed / weak.",
  "socrates.helpStart": "Price at the moment the forecast was published (entry).",
  "socrates.helpEnd": "Price at the end of the forecast horizon.",
  "socrates.helpPct": "Price change over the horizon: (end − start) / start · 100%.",
  "socrates.helpOutcome": "Direction check result: HIT — direction matched; MISS — not; ≈ — not enough data.",
  "socrates.helpPlan": "How the trade plan worked out: win — TP1 reached; stop — stop-loss hit; timeout — no levels were hit.",
  "socrates.helpTP1": "TP1 — whether the take-profit level was reached within the horizon.",
  "socrates.helpSL": "SL — whether the stop-loss level was reached within the horizon.",
  "socrates.expandDetails": "Forecast details",
  "socrates.expandAnalysts": "Forecasts of all analysts in the run window",
  "socrates.expandEmpty": "No forecasts from other analysts found for this window",
  "socrates.expandHorizon": "Horizon",
  "socrates.expandActual": "Actual direction",
  "socrates.expandFav": "Max favorable",
  "socrates.expandAdv": "Max adverse",
  "socrates.expandData": "Data quality",
  "socrates.expandEval": "Evaluation time",
  "socrates.expandProbDown": "Down",

  "common.cancel": "Cancel",
  "common.close": "Close",
};

const DICTS: Record<Lang, Dict> = { ru, en };

const PAGE_TITLES: Record<Lang, string> = {
  ru: "Вердикт Афины",
  en: "Athena's Verdict",
};

function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (m, k) =>
    k in vars ? String(vars[k]) : m,
  );
}

interface I18nCtxValue {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: I18nFn;
}

export type I18nFn = (
  key: string,
  vars?: Record<string, string | number>,
) => string;

const I18nCtx = createContext<I18nCtxValue | null>(null);

function detectLang(): Lang {
  if (typeof window === "undefined") return "ru";
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return stored === "ru" || stored === "en" ? stored : "ru";
}

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  return () => window.removeEventListener("storage", cb);
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const lang: Lang = useSyncExternalStore(subscribe, detectLang, () => "ru");

  useEffect(() => {
    document.title = PAGE_TITLES[lang];
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    try {
      window.localStorage.setItem(STORAGE_KEY, l);
      window.dispatchEvent(new Event("storage"));
    } catch {
      /* noop */
    }
  }, []);

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => {
      const template = DICTS[lang][key] ?? DICTS.ru[key] ?? key;
      return interpolate(template, vars);
    },
    [lang],
  );

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);

  return <I18nCtx.Provider value={value}>{children}</I18nCtx.Provider>;
}

export function useI18n(): I18nCtxValue {
  const ctx = useContext(I18nCtx);
  if (!ctx) throw new Error("useI18n must be used within LanguageProvider");
  return ctx;
}

export function LangToggle() {
  const { lang, setLang } = useI18n();
  return (
    <button
      type="button"
      onClick={() => setLang(lang === "ru" ? "en" : "ru")}
      aria-label={lang === "ru" ? "Switch to English" : "Переключить на русский"}
      title={lang === "ru" ? "Switch to English" : "Переключить на русский"}
      className="rounded-lg border border-line bg-panel px-3 py-1.5 text-sm font-semibold uppercase tracking-wider text-mut transition-colors hover:border-gold/40 hover:text-gold"
    >
      {lang === "ru" ? "EN" : "RU"}
    </button>
  );
}
