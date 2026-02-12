import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { loadAppState, saveAppState, type AppState } from "@/lib/mindful";

const STEPS = [
  {
    title: "Present-moment focusing",
    body: "This is a simple practice: place attention on what is happening now—especially the breath.",
  },
  {
    title: "When the mind wanders",
    body: "It will. Notice the drift, and return gently—without judging yourself.",
  },
  {
    title: "One breath at a time",
    body: "Use the breathing orb to pace inhale and exhale. Make it comfortable.",
  },
  {
    title: "Consistency beats intensity",
    body: "A few minutes daily builds the habit. Your streak tracks simple presence, not perfection.",
  },
];

export default function Onboarding() {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState(0);
  const [state, setState] = useState<AppState>(() => loadAppState());

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  const done = () => {
    setState((s) => ({ ...s, hasCompletedOnboarding: true }));
    setLocation("/");
  };

  const s = STEPS[step];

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
            Onboarding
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
            <div className="text-xs text-muted-foreground" data-testid="text-step-label">
              Step {step + 1} of {STEPS.length}
            </div>
            <div className="mt-2 font-serif text-2xl tracking-[-0.02em]" data-testid="text-step-title">
              {s.title}
            </div>
            <div className="mt-2 text-sm text-muted-foreground" data-testid="text-step-body">
              {s.body}
            </div>

            <div className="mt-5 flex gap-2">
              <Button
                variant="secondary"
                className="soft-ring h-11 flex-1 rounded-2xl"
                onClick={() => setStep((v) => Math.max(0, v - 1))}
                disabled={step === 0}
                data-testid="button-prev"
              >
                Back
              </Button>
              {step === STEPS.length - 1 ? (
                <Button
                  className="soft-ring h-11 flex-1 rounded-2xl"
                  onClick={done}
                  data-testid="button-finish"
                >
                  Finish
                </Button>
              ) : (
                <Button
                  className="soft-ring h-11 flex-1 rounded-2xl"
                  onClick={() => setStep((v) => Math.min(STEPS.length - 1, v + 1))}
                  data-testid="button-next"
                >
                  Next
                </Button>
              )}
            </div>

            <div className="mt-4 grid grid-cols-4 gap-2" aria-hidden="true">
              {STEPS.map((_, i) => (
                <div
                  key={i}
                  className={`h-1.5 rounded-full ${i <= step ? "bg-primary" : "bg-black/10"}`}
                />
              ))}
            </div>
          </Card>

          <Card className="glass mt-4 rounded-3xl p-4">
            <div className="text-sm font-medium" data-testid="text-onboarding-note-title">
              Tip
            </div>
            <div className="mt-1 text-xs text-muted-foreground" data-testid="text-onboarding-note">
              Try one minute first. You’re training a gentle return.
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
