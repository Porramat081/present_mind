import { motion } from "framer-motion";

export function BreathingOrb({
  running,
  dataTestId,
}: {
  running: boolean;
  dataTestId?: string;
}) {
  return (
    <div className="relative h-28 w-28" data-testid={dataTestId ?? "breathing-orb"}>
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          background:
            "radial-gradient(circle at 30% 25%, rgba(255,255,255,.95), rgba(255,255,255,0) 55%), radial-gradient(circle at 70% 75%, rgba(34,211,238,.35), rgba(34,211,238,0) 60%), linear-gradient(135deg, rgba(59,130,246,.35), rgba(34,211,238,.18))",
          boxShadow: "0 20px 60px -40px rgba(2,132,199,.75)",
        }}
        animate={
          running
            ? {
                scale: [0.86, 1.06, 0.86],
                filter: [
                  "saturate(1) blur(0px)",
                  "saturate(1.15) blur(0px)",
                  "saturate(1) blur(0px)",
                ],
              }
            : { scale: 0.95, filter: "saturate(1) blur(0px)" }
        }
        transition={
          running
            ? { duration: 8, ease: "easeInOut", repeat: Infinity }
            : { duration: 0.6, ease: [0.2, 0.8, 0.2, 1] }
        }
      />
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(255,255,255,.20), rgba(255,255,255,0) 65%)",
        }}
        animate={running ? { rotate: 360 } : { rotate: 0 }}
        transition={running ? { duration: 22, ease: "linear", repeat: Infinity } : { duration: 0.6 }}
      />
      <div className="absolute inset-0 grid place-items-center">
        <div
          className="rounded-full bg-white/50 px-3 py-1 text-[11px] font-medium text-foreground/80 shadow-sm"
          data-testid="text-breath-label"
        >
          {running ? "inhale • exhale" : "breathe"}
        </div>
      </div>
    </div>
  );
}
