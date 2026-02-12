import { useMemo } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { getLastNDays, getTodayKey, loadAppState } from "@/lib/mindful";

export default function Stats() {
  const [, setLocation] = useLocation();
  const state = useMemo(() => loadAppState(), []);
  const today = getTodayKey();
  const days = getLastNDays(7);

  const total = state.totalMinutes;
  const streak = state.currentStreak;
  const todayMinutes = state.dailyMinutes[today] ?? 0;

  const week = days.map((d) => ({ day: d, minutes: state.dailyMinutes[d] ?? 0 }));
  const weekTotal = week.reduce((a, b) => a + b.minutes, 0);

  const max = Math.max(10, ...week.map((w) => w.minutes));

  return (
    <div className="app-shell min-h-full">
      <div className="mx-auto max-w-md px-5 pt-6 pb-24">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            className="soft-ring rounded-full"
            onClick={() => setLocation("/")}
            data-testid="button-back-home"
          >
            Back
          </Button>
          <div className="text-sm text-muted-foreground" data-testid="text-mode-label">
            Stats
          </div>
          <div className="w-16" />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.2, 0.8, 0.2, 1] }}
          className="mt-4"
        >
          <Card className="glass rounded-3xl p-5">
            <div className="text-xs text-muted-foreground" data-testid="text-stats-summary-label">
              Summary
            </div>

            <div className="mt-3 grid grid-cols-3 gap-3">
              <div className="rounded-2xl bg-white/55 p-3">
                <div className="text-xs text-muted-foreground" data-testid="text-total-label">
                  Total
                </div>
                <div className="mt-1 text-xl font-semibold" data-testid="text-total-minutes">
                  {total}
                </div>
                <div className="text-xs text-muted-foreground">minutes</div>
              </div>
              <div className="rounded-2xl bg-white/55 p-3">
                <div className="text-xs text-muted-foreground" data-testid="text-streak-label">
                  Streak
                </div>
                <div className="mt-1 text-xl font-semibold" data-testid="text-streak-days">
                  {streak}
                </div>
                <div className="text-xs text-muted-foreground">days</div>
              </div>
              <div className="rounded-2xl bg-white/55 p-3">
                <div className="text-xs text-muted-foreground" data-testid="text-today-label">
                  Today
                </div>
                <div className="mt-1 text-xl font-semibold" data-testid="text-today-minutes">
                  {todayMinutes}
                </div>
                <div className="text-xs text-muted-foreground">minutes</div>
              </div>
            </div>

            <Separator className="my-4" />

            <div className="text-sm font-medium" data-testid="text-week-title">
              Last 7 days
            </div>
            <div className="mt-3 grid grid-cols-7 gap-2">
              {week.map((w) => {
                const h = Math.round((w.minutes / max) * 44);
                return (
                  <div key={w.day} className="flex flex-col items-center gap-2">
                    <div
                      className="w-full rounded-full bg-black/5"
                      style={{ height: 44 }}
                      data-testid={`bar-wrap-${w.day}`}
                    >
                      <div
                        className="w-full rounded-full bg-primary/80"
                        style={{ height: h, marginTop: 44 - h }}
                        data-testid={`bar-${w.day}`}
                      />
                    </div>
                    <div className="text-[10px] text-muted-foreground" data-testid={`text-day-${w.day}`}>
                      {new Date(w.day).toLocaleDateString(undefined, { weekday: "narrow" })}
                    </div>
                  </div>
                );
              })}
            </div>

            <Separator className="my-4" />

            <div className="rounded-2xl bg-white/55 p-3">
              <div className="text-xs text-muted-foreground" data-testid="text-week-total-label">
                This week
              </div>
              <div className="mt-1 text-xl font-semibold" data-testid="text-week-total-minutes">
                {weekTotal}
              </div>
              <div className="text-xs text-muted-foreground">minutes</div>
            </div>
          </Card>

          <Card className="glass mt-4 rounded-3xl p-4">
            <div className="text-sm font-medium" data-testid="text-offline-title">
              Offline-first
            </div>
            <div className="mt-1 text-xs text-muted-foreground" data-testid="text-offline-subtitle">
              Stats are stored on-device in this prototype.
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
