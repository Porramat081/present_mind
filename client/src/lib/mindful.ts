export type Soundscape = "off" | "rain" | "forest" | "white";
export type ReminderFrequency = "off" | "hourly" | "every_3_hours" | "morning_evening";

export type AppState = {
  hasCompletedOnboarding: boolean;
  totalMinutes: number;
  currentStreak: number;
  lastMeditationDay: string | null; // YYYY-MM-DD
  dailyMinutes: Record<string, number>; // key: YYYY-MM-DD
  reminders: {
    enabled: boolean;
    frequency: ReminderFrequency;
    phrase: string;
  };
};

const STORAGE_KEY = "present_mindful_state_v1";

export function getTodayKey(date = new Date()) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function getLastNDays(n: number) {
  const out: string[] = [];
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    out.push(getTodayKey(d));
  }
  return out;
}

export function clamp(v: number, min: number, max: number) {
  if (Number.isNaN(v)) return min;
  return Math.max(min, Math.min(max, v));
}

export function formatTime(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export function soundscapeLabel(sound: Soundscape) {
  if (sound === "rain") return "Rain";
  if (sound === "forest") return "Forest";
  if (sound === "white") return "White noise";
  return "Off";
}

export function guidedScript(durationMin: number) {
  const d = clamp(durationMin, 5, 20);
  return {
    start:
      "Find a comfortable posture. Let your gaze soften or close your eyes. Take one slow inhale… and a long exhale. Feel where the breath is most vivid—nose, chest, or belly.",
    middle:
      d <= 7
        ? "For the next few breaths, stay close to sensation. If you notice thinking, label it gently—thinking—and return to the next inhale."
        : "Let attention rest on breathing. When you notice the mind pull away, acknowledge it kindly and return to sensation. Nothing to fix—just returning.",
    end:
      "Now widen attention. Feel the whole body breathing. Notice sounds, temperature, and contact with the surface beneath you. When you’re ready, open your eyes and carry one breath into the next moment.",
  };
}

export function defaultState(): AppState {
  return {
    hasCompletedOnboarding: false,
    totalMinutes: 0,
    currentStreak: 0,
    lastMeditationDay: null,
    dailyMinutes: {},
    reminders: {
      enabled: false,
      frequency: "off",
      phrase: "Return to your breath.",
    },
  };
}

export function loadAppState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw);
    return {
      ...defaultState(),
      ...parsed,
      reminders: {
        ...defaultState().reminders,
        ...(parsed?.reminders ?? {}),
      },
    } as AppState;
  } catch {
    return defaultState();
  }
}

export function saveAppState(state: AppState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore
  }
}
