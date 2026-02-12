import { useEffect, useMemo, useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Bell } from "lucide-react";
import { loadAppState, saveAppState, type AppState, type ReminderFrequency } from "@/lib/mindful";

export default function Reminders() {
  const [, setLocation] = useLocation();
  const [state, setState] = useState<AppState>(() => loadAppState());

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  const supported = "Notification" in window;

  const request = async () => {
    if (!supported) return;
    if (Notification.permission === "granted") return;
    await Notification.requestPermission();
  };

  const schedule = () => {
    // Browser limitation: real background scheduling requires native or service worker.
    // In this prototype, we show reminders while the app is open.
  };

  const freqLabel = (f: ReminderFrequency) => {
    if (f === "off") return "Off";
    if (f === "hourly") return "Hourly";
    if (f === "morning_evening") return "Morning + Evening";
    return "Every 3 hours";
  };

  const remindersActive = state.reminders.enabled && state.reminders.frequency !== "off";

  // in-app reminders while open
  useEffect(() => {
    if (!remindersActive) return;
    if (Notification.permission !== "granted") return;

    const getIntervalMs = () => {
      const f = state.reminders.frequency;
      if (f === "hourly") return 60 * 60 * 1000;
      if (f === "every_3_hours") return 3 * 60 * 60 * 1000;
      if (f === "morning_evening") return 6 * 60 * 60 * 1000;
      return 0;
    };

    const interval = getIntervalMs();
    if (!interval) return;

    const id = window.setInterval(() => {
      const title = "Return to now";
      const body = state.reminders.phrase;
      // eslint-disable-next-line no-new
      new Notification(title, { body });
    }, interval);

    return () => window.clearInterval(id);
  }, [remindersActive, state.reminders.frequency, state.reminders.phrase]);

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
            Reminders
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
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-sm font-medium" data-testid="text-reminder-title">
                  Mindfulness reminders
                </div>
                <div className="mt-1 text-xs text-muted-foreground" data-testid="text-reminder-subtitle">
                  Gentle notifications to return to the present moment.
                </div>
              </div>
              <Bell className="mt-0.5 h-5 w-5 text-muted-foreground" />
            </div>

            <div className="mt-4 flex items-center justify-between rounded-2xl bg-white/55 p-3">
              <div>
                <div className="text-sm font-medium" data-testid="text-reminder-enabled-label">
                  Enabled
                </div>
                <div className="text-xs text-muted-foreground" data-testid="text-reminder-enabled-help">
                  While the app is open (prototype).
                </div>
              </div>
              <Switch
                checked={state.reminders.enabled}
                onCheckedChange={(v) => setState((s) => ({ ...s, reminders: { ...s.reminders, enabled: v } }))}
                data-testid="switch-reminders"
              />
            </div>

            <div className="mt-4 grid gap-4">
              <div>
                <div className="text-sm font-medium" data-testid="text-frequency-label">
                  Frequency
                </div>
                <div className="mt-2">
                  <Select
                    value={state.reminders.frequency}
                    onValueChange={(v) =>
                      setState((s) => ({ ...s, reminders: { ...s.reminders, frequency: v as any } }))
                    }
                  >
                    <SelectTrigger className="soft-ring h-11 rounded-2xl bg-white/60" data-testid="select-frequency">
                      <SelectValue placeholder="Choose" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="off" data-testid="option-frequency-off">Off</SelectItem>
                      <SelectItem value="hourly" data-testid="option-frequency-hourly">Hourly</SelectItem>
                      <SelectItem value="every_3_hours" data-testid="option-frequency-3">Every 3 hours</SelectItem>
                      <SelectItem value="morning_evening" data-testid="option-frequency-me">Morning + Evening</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="mt-1 text-xs text-muted-foreground" data-testid="text-frequency-help">
                  {freqLabel(state.reminders.frequency)}
                </div>
              </div>

              <div>
                <div className="text-sm font-medium" data-testid="text-phrase-label">
                  Reminder phrase
                </div>
                <div className="mt-2">
                  <input
                    className="soft-ring h-11 w-full rounded-2xl border bg-white/60 px-3 text-sm"
                    value={state.reminders.phrase}
                    onChange={(e) =>
                      setState((s) => ({ ...s, reminders: { ...s.reminders, phrase: e.target.value } }))
                    }
                    placeholder="Return to your breath"
                    data-testid="input-phrase"
                  />
                </div>
                <div className="mt-1 text-xs text-muted-foreground" data-testid="text-phrase-help">
                  Keep it short and kind.
                </div>
              </div>

              <div className="rounded-2xl bg-white/55 p-3">
                <div className="text-sm font-medium" data-testid="text-permissions-title">
                  Permissions
                </div>
                <div className="mt-1 text-xs text-muted-foreground" data-testid="text-permissions-subtitle">
                  You’ll be asked once to allow notifications.
                </div>
                <div className="mt-3 flex gap-2">
                  <Button
                    variant="secondary"
                    className="soft-ring h-10 rounded-2xl"
                    onClick={request}
                    data-testid="button-request-permission"
                  >
                    Request permission
                  </Button>
                  <Button
                    className="soft-ring h-10 rounded-2xl"
                    onClick={schedule}
                    data-testid="button-test-reminder"
                  >
                    Test reminder
                  </Button>
                </div>
              </div>

              <Card className="rounded-3xl border bg-white/50 p-4 shadow-none">
                <div className="text-sm font-medium" data-testid="text-native-note-title">
                  Note
                </div>
                <div className="mt-1 text-xs text-muted-foreground" data-testid="text-native-note">
                  Real background notifications require a native Android build. This prototype shows the reminder
                  experience.
                </div>
              </Card>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
