import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Moon, Sparkles, Waves } from "lucide-react";
import { getTodayKey, loadAppState, saveAppState, type AppState } from "@/lib/mindful";

const QUICK_MINUTES = [1, 3, 5, 10, 15, 20] as const;

function formatMinutes(min: number) {
  return `${min} min`;
}

export default function Home() {
  const [, setLocation] = useLocation();
  const [duration, setDuration] = useState(10);
  const [state, setState] = useState<AppState>(() => loadAppState());

  const today = useMemo(() => getTodayKey(), []);

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  useEffect(() => {
    const s = loadAppState();
    setState(s);
  }, [today]);

  const stats = useMemo(() => {
    return {
      totalMinutes: state.totalMinutes,
      currentStreak: state.currentStreak,
      todayMinutes: state.dailyMinutes[today] ?? 0,
    };
  }, [state, today]);

  return (
    <div className="app-shell min-h-full">
      <div className="mx-auto max-w-md px-5 pt-8 pb-24">
        <header className="flex items-center justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border bg-white/70 px-3 py-1 text-xs text-foreground/80 shadow-sm backdrop-blur">
              <span className="inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
              <span data-testid="text-app-tagline">present-moment focus</span>
            </div>
            <h1
              className="mt-4 font-serif text-3xl leading-tight tracking-[-0.02em]"
              data-testid="text-title"
            >
              Present
            </h1>
            <p className="mt-2 text-sm text-muted-foreground" data-testid="text-subtitle">
              Timers, gentle guidance, and breath pacing—designed to disappear.
            </p>
          </div>
          <Link href="/stats" data-testid="link-stats">
            <Button
              variant="secondary"
              className="soft-ring h-10 rounded-full px-3"
              data-testid="button-open-stats"
            >
              <Sparkles className="mr-2 h-4 w-4" />
              Stats
            </Button>
          </Link>
        </header>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
          className="mt-6"
        >
          <Card className="glass rounded-3xl p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs text-muted-foreground" data-testid="text-today-label">
                  Today
                </div>
                <div className="mt-1 flex items-baseline gap-2">
                  <div className="text-2xl font-semibold" data-testid="text-today-minutes">
                    {stats.todayMinutes}
                  </div>
                  <div className="text-sm text-muted-foreground">minutes</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge
                  variant="secondary"
                  className="rounded-full bg-white/60"
                  data-testid="badge-streak"
                >
                  <Waves className="mr-1 h-3.5 w-3.5" />
                  {stats.currentStreak} day streak
                </Badge>
                <Link href="/onboarding" data-testid="link-onboarding">
                  <Button
                    variant="ghost"
                    className="soft-ring h-10 w-10 rounded-full"
                    data-testid="button-open-onboarding"
                  >
                    <Moon className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between">
                <div className="text-sm font-medium" data-testid="text-duration-label">
                  Quick session
                </div>
                <div className="text-sm text-muted-foreground" data-testid="text-duration-value">
                  {formatMinutes(duration)}
                </div>
              </div>

              <div className="mt-3">
                <Slider
                  value={[duration]}
                  min={1}
                  max={20}
                  step={1}
                  onValueChange={(v) => setDuration(v[0] ?? 10)}
                  data-testid="slider-duration"
                />
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {QUICK_MINUTES.map((m) => {
                  const active = duration === m;
                  return (
                    <button
                      key={m}
                      type="button"
                      className={`no-select soft-ring rounded-full border px-3 py-1.5 text-sm transition ${
                        active
                          ? "bg-primary text-primary-foreground border-transparent shadow-sm"
                          : "bg-white/55 text-foreground/90 hover:bg-white/70"
                      }`}
                      onClick={() => setDuration(m)}
                      data-testid={`button-quick-${m}`}
                    >
                      {m}
                    </button>
                  );
                })}
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3">
                <Button
                  className="soft-ring h-12 rounded-2xl text-base"
                  onClick={() =>
                    setLocation(`/timer?minutes=${encodeURIComponent(duration)}&mode=timer`)
                  }
                  data-testid="button-start-meditation"
                >
                  Start Meditation
                </Button>

                <div className="grid grid-cols-2 gap-3">
                  <Link href="/timer" data-testid="link-custom-timer">
                    <Button
                      variant="secondary"
                      className="soft-ring h-11 w-full rounded-2xl"
                      data-testid="button-open-timer"
                    >
                      Customize Timer
                    </Button>
                  </Link>
                  <Link href="/guided" data-testid="link-guided">
                    <Button
                      variant="secondary"
                      className="soft-ring h-11 w-full rounded-2xl"
                      data-testid="button-open-guided"
                    >
                      Guided
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </Card>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <Link href="/reminders" data-testid="link-reminders">
              <Card className="glass rounded-3xl p-4 transition hover:-translate-y-0.5">
                <div className="text-sm font-medium" data-testid="text-reminders-title">
                  Reminders
                </div>
                <div className="mt-1 text-xs text-muted-foreground" data-testid="text-reminders-subtitle">
                  Gentle nudges during the day
                </div>
              </Card>
            </Link>
            <Link href="/stats" data-testid="link-stats-tile">
              <Card className="glass rounded-3xl p-4 transition hover:-translate-y-0.5">
                <div className="text-sm font-medium" data-testid="text-stats-title">
                  Streaks
                </div>
                <div className="mt-1 text-xs text-muted-foreground" data-testid="text-stats-subtitle">
                  Total minutes, consistency
                </div>
              </Card>
            </Link>
          </div>

          <AnimatePresence>
            {state.hasCompletedOnboarding ? null : (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
                className="mt-4"
              >
                <Card className="glass rounded-3xl p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-medium" data-testid="text-onboarding-cta-title">
                        New here?
                      </div>
                      <div
                        className="mt-1 text-xs text-muted-foreground"
                        data-testid="text-onboarding-cta-subtitle"
                      >
                        A 45-second intro to present-moment focusing.
                      </div>
                    </div>
                    <Link href="/onboarding" data-testid="link-onboarding-cta">
                      <Button
                        className="soft-ring rounded-2xl"
                        data-testid="button-open-onboarding-cta"
                      >
                        Start
                      </Button>
                    </Link>
                  </div>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
