import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Pause, Play, RotateCcw } from "lucide-react";
import { BreathingOrb } from "@/components/breathing-orb";
import {
  clamp,
  formatTime,
  getTodayKey,
  guidedScript,
  loadAppState,
  saveAppState,
  type AppState,
} from "@/lib/mindful";

export default function Guided() {
  const [, setLocation] = useLocation();

  const [durationMin, setDurationMin] = useState(7);
  const [remaining, setRemaining] = useState(7 * 60);
  const [running, setRunning] = useState(false);

  const [state, setState] = useState<AppState>(() => loadAppState());

  const utterRef = useRef<SpeechSynthesisUtterance | null>(null);

  const totalSeconds = durationMin * 60;
  const progress = 1 - remaining / totalSeconds;

  useEffect(() => {
    setRemaining(durationMin * 60);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [durationMin]);

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setRemaining((r) => Math.max(0, r - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (remaining !== 0) return;
    if (!running) return;

    setRunning(false);

    const minutesCompleted = clamp(Math.round(totalSeconds / 60), 1, 20);
    const today = getTodayKey();

    setState((s) => {
      const alreadyLogged = (s.dailyMinutes[today] ?? 0) >= minutesCompleted;
      if (alreadyLogged) return s;

      const nextDaily = { ...s.dailyMinutes, [today]: (s.dailyMinutes[today] ?? 0) + minutesCompleted };
      const nextTotal = s.totalMinutes + minutesCompleted;
      const streak = s.currentStreak;
      const last = s.lastMeditationDay;

      const newStreak = (() => {
        if (!last) return 1;
        if (last === today) return streak;
        const lastDate = new Date(last);
        const todayDate = new Date(today);
        const diff = Math.round((+todayDate - +lastDate) / (1000 * 60 * 60 * 24));
        if (diff === 1) return streak + 1;
        return 1;
      })();

      return {
        ...s,
        totalMinutes: nextTotal,
        dailyMinutes: nextDaily,
        currentStreak: newStreak,
        lastMeditationDay: today,
      };
    });
  }, [remaining, running, totalSeconds]);

  const script = useMemo(() => guidedScript(durationMin), [durationMin]);

  const speak = (text: string) => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.92;
    u.pitch = 0.95;
    u.volume = 0.9;
    utterRef.current = u;
    window.speechSynthesis.speak(u);
  };

  const stopSpeak = () => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    utterRef.current = null;
  };

  const onStart = () => {
    setRunning(true);
    speak(script.start);
    window.setTimeout(() => speak(script.middle), 45_000);
    window.setTimeout(() => speak(script.end), Math.max(10_000, totalSeconds * 1000 - 25_000));
  };

  const onPause = () => {
    setRunning(false);
    stopSpeak();
  };

  const onReset = () => {
    setRunning(false);
    stopSpeak();
    setRemaining(durationMin * 60);
  };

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
            Guided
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
            <div className="text-xs text-muted-foreground" data-testid="text-guided-title">
              Simple audio guidance
            </div>
            <div className="mt-2 flex items-center justify-between">
              <div>
                <div className="font-serif text-4xl tracking-[-0.02em]" data-testid="text-remaining">
                  {formatTime(remaining)}
                </div>
                <div className="mt-1 text-xs text-muted-foreground" data-testid="text-duration">
                  {durationMin} minute session
                </div>
              </div>
              <div className="relative">
                <BreathingOrb running={running} dataTestId="breathing-orb" />
                <div
                  className="pointer-events-none absolute inset-0 rounded-full"
                  style={{
                    background:
                      "radial-gradient(circle at 40% 30%, rgba(255,255,255,.9), rgba(255,255,255,0) 55%)",
                    opacity: 0.55,
                  }}
                />
              </div>
            </div>

            <div className="mt-4">
              <div className="h-2 w-full overflow-hidden rounded-full bg-black/5">
                <motion.div
                  className="h-full rounded-full bg-primary"
                  initial={false}
                  animate={{ width: `${Math.round(progress * 100)}%` }}
                  transition={{ type: "spring", stiffness: 200, damping: 24 }}
                />
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2">
              <Button
                className="soft-ring h-11 rounded-2xl"
                onClick={running ? onPause : onStart}
                data-testid="button-toggle-running"
              >
                {running ? (
                  <>
                    <Pause className="mr-2 h-4 w-4" /> Pause
                  </>
                ) : (
                  <>
                    <Play className="mr-2 h-4 w-4" /> Start
                  </>
                )}
              </Button>
              <Button
                variant="secondary"
                className="soft-ring h-11 rounded-2xl"
                onClick={onReset}
                data-testid="button-reset"
              >
                <RotateCcw className="mr-2 h-4 w-4" /> Reset
              </Button>
              <Button
                variant="secondary"
                className="soft-ring h-11 rounded-2xl"
                onClick={() => {
                  setDurationMin((d) => {
                    const next = d === 7 ? 10 : d === 10 ? 5 : 7;
                    return next;
                  });
                }}
                data-testid="button-cycle-duration"
              >
                {durationMin}m
              </Button>
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between">
                <div className="text-sm font-medium" data-testid="text-duration-custom-label">
                  Duration
                </div>
                <div className="text-sm text-muted-foreground" data-testid="text-duration-custom-value">
                  {durationMin} min
                </div>
              </div>
              <div className="mt-3">
                <Slider
                  value={[durationMin]}
                  min={5}
                  max={20}
                  step={1}
                  onValueChange={(v) => setDurationMin(v[0] ?? 7)}
                  data-testid="slider-duration-custom"
                />
              </div>
              <div className="mt-2 text-xs text-muted-foreground" data-testid="text-guided-help">
                Uses your device voice for offline guidance.
              </div>
            </div>
          </Card>

          <Card className="glass mt-4 rounded-3xl p-4">
            <div className="text-sm font-medium" data-testid="text-guided-script-title">
              Guidance focus
            </div>
            <div className="mt-1 text-xs text-muted-foreground" data-testid="text-guided-script-preview">
              “Feel the next breath. Notice where it’s most vivid. If thoughts arise, acknowledge and
              return.”
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
