import { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useSearch } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { BreathingOrb } from "@/components/breathing-orb";
import {
  clamp,
  formatTime,
  getTodayKey,
  loadAppState,
  saveAppState,
  type AppState,
  type Soundscape,
  soundscapeLabel,
} from "@/lib/mindful";

function useQueryParams() {
  const search = useSearch();
  return useMemo(() => new URLSearchParams(search), [search]);
}

function createPinkNoise(ctx: AudioContext) {
  const bufferSize = 2 * ctx.sampleRate;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let b0 = 0,
    b1 = 0,
    b2 = 0,
    b3 = 0,
    b4 = 0,
    b5 = 0,
    b6 = 0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.969 * b2 + white * 0.153852;
    b3 = 0.8665 * b3 + white * 0.3104856;
    b4 = 0.55 * b4 + white * 0.5329522;
    b5 = -0.7616 * b5 - white * 0.016898;
    data[i] = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
    data[i] *= 0.11;
    b6 = white * 0.115926;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  return source;
}

function createWhiteNoise(ctx: AudioContext) {
  const bufferSize = 2 * ctx.sampleRate;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  return source;
}

function createForest(ctx: AudioContext) {
  // Layer: pink noise (wind) + occasional bird-like chirps
  const output = ctx.createGain();
  output.gain.value = 0.12;

  const wind = createPinkNoise(ctx);
  const windGain = ctx.createGain();
  windGain.gain.value = 0.8;
  wind.connect(windGain).connect(output);

  const chirper = ctx.createOscillator();
  chirper.type = "sine";
  chirper.frequency.value = 880;

  const chirpGain = ctx.createGain();
  chirpGain.gain.value = 0;
  chirper.connect(chirpGain).connect(output);

  const lfo = ctx.createOscillator();
  lfo.type = "sine";
  lfo.frequency.value = 0.15;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.5;
  lfo.connect(lfoGain);

  // use lfo to mod chirp frequency a bit
  lfoGain.connect(chirper.frequency);

  const start = () => {
    wind.start();
    chirper.start();
    lfo.start();

    const scheduleChirp = () => {
      const now = ctx.currentTime;
      const t = now + 0.05;
      // envelope
      chirpGain.gain.cancelScheduledValues(now);
      chirpGain.gain.setValueAtTime(0, now);
      chirpGain.gain.linearRampToValueAtTime(0.28, t);
      chirpGain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);

      // randomize base
      chirper.frequency.setValueAtTime(720 + Math.random() * 520, now);

      const next = 3.5 + Math.random() * 7.5;
      window.setTimeout(scheduleChirp, next * 1000);
    };

    window.setTimeout(scheduleChirp, 1200);
  };

  return { node: output, start, stop: () => {} };
}

function createRain(ctx: AudioContext) {
  // Layer: white noise filtered + gentle random droplets (short filtered bursts)
  const output = ctx.createGain();
  output.gain.value = 0.12;

  const noise = createWhiteNoise(ctx);
  const bandpass = ctx.createBiquadFilter();
  bandpass.type = "bandpass";
  bandpass.frequency.value = 1200;
  bandpass.Q.value = 0.7;
  noise.connect(bandpass).connect(output);

  const dropletFilter = ctx.createBiquadFilter();
  dropletFilter.type = "highpass";
  dropletFilter.frequency.value = 900;

  const dropletGain = ctx.createGain();
  dropletGain.gain.value = 0;

  dropletFilter.connect(dropletGain).connect(output);

  const start = () => {
    noise.start();

    const tick = () => {
      const now = ctx.currentTime;
      const t = now + 0.01;
      dropletGain.gain.cancelScheduledValues(now);
      dropletGain.gain.setValueAtTime(0, now);
      dropletGain.gain.linearRampToValueAtTime(0.35, t);
      dropletGain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);

      dropletFilter.frequency.setValueAtTime(700 + Math.random() * 2200, now);

      const next = 0.08 + Math.random() * 0.18;
      window.setTimeout(tick, next * 1000);
    };
    window.setTimeout(tick, 200);
  };

  return { node: output, start, stop: () => {} };
}

function createSoundscape(ctx: AudioContext, sound: Soundscape) {
  const master = ctx.createGain();
  master.gain.value = 0.0;

  let source: AudioNode | null = null;
  let starters: (() => void)[] = [];

  if (sound === "white") {
    const n = createWhiteNoise(ctx);
    source = n;
    starters = [() => n.start()];
  }
  if (sound === "rain") {
    const r = createRain(ctx);
    source = r.node;
    starters = [() => r.start()];
  }
  if (sound === "forest") {
    const f = createForest(ctx);
    source = f.node;
    starters = [() => f.start()];
  }

  if (source) source.connect(master);

  const start = () => {
    starters.forEach((s) => s());
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(0.0, now);
    master.gain.linearRampToValueAtTime(0.9, now + 0.6);
  };

  const stop = () => {
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0.0, now + 0.4);
  };

  return { node: master, start, stop };
}

export default function Timer() {
  const [, setLocation] = useLocation();
  const params = useQueryParams();

  const initialMinutes = clamp(Number(params.get("minutes") ?? 10), 1, 20);
  const initialSound = (params.get("sound") as Soundscape | null) ?? "off";

  const [durationMin, setDurationMin] = useState(initialMinutes);
  const [remaining, setRemaining] = useState(initialMinutes * 60);
  const [running, setRunning] = useState(false);
  const [sound, setSound] = useState<Soundscape>(initialSound);
  const [volume, setVolume] = useState(0.55);
  const [muted, setMuted] = useState(false);

  const [state, setState] = useState<AppState>(() => loadAppState());

  const audioCtxRef = useRef<AudioContext | null>(null);
  const soundRef = useRef<ReturnType<typeof createSoundscape> | null>(null);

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

    const minutesCompleted = Math.round(totalSeconds / 60);
    const today = getTodayKey();

    setState((s) => {
      const alreadyLogged = (s.dailyMinutes[today] ?? 0) >= minutesCompleted;
      if (alreadyLogged) return s;

      const nextDaily = { ...s.dailyMinutes, [today]: (s.dailyMinutes[today] ?? 0) + minutesCompleted };
      const nextTotal = s.totalMinutes + minutesCompleted;
      const streak = s.currentStreak;
      const last = s.lastMeditationDay;

      // streak logic: if meditated yesterday or today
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

  const ensureAudio = async () => {
    if (sound === "off") return;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === "suspended") await ctx.resume();

    if (!soundRef.current) {
      soundRef.current = createSoundscape(ctx, sound);
      soundRef.current.node.connect(ctx.destination);
      soundRef.current.start();
    }
  };

  const teardownAudio = () => {
    if (soundRef.current) {
      soundRef.current.stop();
      soundRef.current = null;
    }
  };

  useEffect(() => {
    if (!audioCtxRef.current || !soundRef.current) return;
    const g = soundRef.current.node as GainNode;
    const next = muted ? 0 : volume;
    g.gain.value = next;
  }, [volume, muted]);

  useEffect(() => {
    teardownAudio();
    if (running) {
      void ensureAudio();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sound]);

  useEffect(() => {
    const onVis = () => {
      // keep running, but mute on background if user prefers
      // (no-op)
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  const headline = useMemo(() => {
    return running ? "Stay with the breath" : "Ready when you are";
  }, [running]);

  const onStart = async () => {
    setRunning(true);
    await ensureAudio();
  };

  const onPause = () => {
    setRunning(false);
    teardownAudio();
  };

  const onReset = () => {
    setRunning(false);
    teardownAudio();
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
            Timer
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
            <div className="text-xs text-muted-foreground" data-testid="text-headline-label">
              {headline}
            </div>
            <div className="mt-2 flex items-center justify-between">
              <div>
                <div className="font-serif text-4xl tracking-[-0.02em]" data-testid="text-remaining">
                  {formatTime(remaining)}
                </div>
                <div className="mt-1 text-xs text-muted-foreground" data-testid="text-duration">
                  Session: {durationMin} minutes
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
                onClick={() => setMuted((m) => !m)}
                data-testid="button-mute"
              >
                {muted ? <VolumeX className="mr-2 h-4 w-4" /> : <Volume2 className="mr-2 h-4 w-4" />}
                {muted ? "Muted" : "Sound"}
              </Button>
            </div>

            <div className="mt-5 grid gap-4">
              <div>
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
                    min={1}
                    max={20}
                    step={1}
                    onValueChange={(v) => setDurationMin(v[0] ?? 10)}
                    data-testid="slider-duration-custom"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-sm font-medium" data-testid="text-sound-label">
                    Background sound
                  </div>
                  <div className="mt-2">
                    <Select value={sound} onValueChange={(v) => setSound(v as Soundscape)}>
                      <SelectTrigger className="soft-ring h-11 rounded-2xl bg-white/60" data-testid="select-sound">
                        <SelectValue placeholder="Choose" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="off" data-testid="option-sound-off">Off</SelectItem>
                        <SelectItem value="rain" data-testid="option-sound-rain">Rain</SelectItem>
                        <SelectItem value="forest" data-testid="option-sound-forest">Forest</SelectItem>
                        <SelectItem value="white" data-testid="option-sound-white">White noise</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground" data-testid="text-sound-help">
                    {sound === "off" ? "Silent." : `${soundscapeLabel(sound)} (offline)`}
                  </div>
                </div>

                <div>
                  <div className="text-sm font-medium" data-testid="text-volume-label">
                    Volume
                  </div>
                  <div className="mt-3">
                    <Slider
                      value={[Math.round(volume * 100)]}
                      min={0}
                      max={100}
                      step={1}
                      onValueChange={(v) => setVolume((v[0] ?? 55) / 100)}
                      data-testid="slider-volume"
                    />
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground" data-testid="text-volume-help">
                    {muted ? "Muted" : `${Math.round(volume * 100)}%`}
                  </div>
                </div>
              </div>
            </div>
          </Card>

          <AnimatePresence>
            {!running ? null : (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.45, ease: [0.2, 0.8, 0.2, 1] }}
                className="mt-4"
              >
                <Card className="glass rounded-3xl p-4">
                  <div className="text-sm" data-testid="text-present-cue">
                    Notice <span className="font-medium">one inhale</span> … one exhale.
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground" data-testid="text-present-cue-sub">
                    If the mind wanders, gently return.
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
