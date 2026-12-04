"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { getDailyQuestion, nextDailyReset } from "@/lib/quiz/daily";
import { Button } from "@/components/ui/button";
import { AppScene, AppTopBar } from "@/components/layout/app-shell";
import { ArrowRight, RefreshCw, Share2, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export default function DailyPromptClient() {
  const [now, setNow] = useState<Date>(() => new Date());
  const [picked, setPicked] = useState<string | null>(null);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);

  const q = useMemo(() => getDailyQuestion(now), [now]);
  const reset = useMemo(() => nextDailyReset(now), [now]);
  const chosen = q.options.find((o) => o.key === picked);

  const msLeft = reset.getTime() - now.getTime();
  const h = Math.floor(msLeft / 3_600_000);
  const m = Math.floor((msLeft % 3_600_000) / 60_000);

  const share = async () => {
    const text = picked
      ? `Today I learned I'm: "${chosen?.result ?? ""}" 🤯 — answer today's question on Aura!`
      : `There's a question a day on Aura — what would you answer? ✨`;
    const url = `${window.location.origin}/daily`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Today's Question — Aura", text, url });
        return;
      } catch {
        /* cancelled */
      }
    }
    try {
      await navigator.clipboard.writeText(`${text} → ${url}`);
      toast.success("Copied to clipboard!");
    } catch {
      toast.error("Couldn't copy automatically.");
    }
  };

  return (
    <AppScene accent="orange">
      <AppTopBar
        backLabel="Home"
        right={
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-orange-200/80">
            Resets in {h}h {m}m
          </span>
        }
      />

      <div className="mx-auto mt-10 max-w-2xl">
        <div className="relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-white/[0.035] p-7 text-center backdrop-blur-2xl md:p-10">
          <div aria-hidden className="absolute -right-24 -top-28 size-80 rounded-full bg-orange-500/20 blur-[110px]" />
          <div aria-hidden className="absolute -bottom-28 -left-24 size-80 rounded-full bg-amber-500/20 blur-[110px]" />

          <span className="relative inline-flex items-center gap-2 rounded-full border border-orange-400/20 bg-orange-400/10 px-4 py-1.5 text-xs font-semibold text-orange-200">
            <SunIcon /> Today&apos;s question
          </span>
          <div className="relative mx-auto mt-7 grid size-20 place-items-center rounded-[1.75rem] bg-gradient-to-br from-orange-400/25 to-amber-400/10 text-4xl ring-1 ring-white/15">
            {q.emoji}
          </div>
          <h1 className="relative mx-auto mt-6 max-w-xl font-display text-3xl font-bold leading-snug tracking-tight md:text-4xl">
            {q.text}
          </h1>
          <p className="relative mt-3 text-sm text-white/45">
            Pick what you&apos;d really do. New question every day.
          </p>
        </div>

        <div className="mt-5 space-y-2.5">
          {q.options.map((opt, i) => {
            const isPicked = picked === opt.key;
            return (
              <motion.button
                key={opt.key}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.06 * i }}
                onClick={() => setPicked(opt.key)}
                disabled={picked !== null}
                className={cn(
                  "flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all",
                  isPicked
                    ? "border-orange-400/60 bg-orange-400/15 ring-2 ring-orange-400/20"
                    : picked === null
                      ? "border-white/10 bg-white/[0.04] hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.07]"
                      : "border-white/[0.06] bg-white/[0.02] opacity-40"
                )}
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-orange-400/30 to-amber-400/10 text-lg ring-1 ring-white/10">
                  {opt.emoji}
                </span>
                <span className="text-sm font-medium leading-snug text-white/90 md:text-base">
                  {opt.label}
                </span>
                {isPicked && (
                  <span className="ml-auto grid size-6 shrink-0 place-items-center rounded-full bg-orange-400 text-xs font-bold text-black">
                    ✓
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          {chosen && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mt-5 overflow-hidden rounded-3xl border border-orange-400/20 bg-gradient-to-br from-orange-500/10 via-amber-500/[0.04] to-transparent p-6 text-center backdrop-blur-xl md:p-8"
            >
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-orange-200/80">
                Your daily read
              </p>
              <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-white/70">
                {chosen.result}
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Button
                  onClick={share}
                  className="h-11 flex-1 rounded-full bg-gradient-to-r from-orange-400 to-amber-400 font-bold text-black hover:from-orange-300 hover:to-amber-300"
                >
                  <Share2 className="mr-2 size-4" /> Share today
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setPicked(null)}
                  className="h-11 flex-1 rounded-full border-white/15 bg-transparent text-white hover:bg-white/10 hover:text-white"
                >
                  <RefreshCw className="mr-2 size-4" /> Choose again
                </Button>
              </div>
              <p className="mt-5 text-xs text-white/35">
                Want the full picture?{" "}
                <Link
                  href="/personality"
                  className="font-semibold text-orange-200 underline underline-offset-2 hover:text-orange-100"
                >
                  Take the 15-dimension test
                </Link>{" "}
                — about 3 minutes.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {!chosen && (
          <p className="mt-6 flex items-center justify-center gap-1.5 text-center text-xs text-white/30">
            <Sparkles className="size-3.5 text-orange-300" />
            Come back tomorrow for a new one.
          </p>
        )}

        <div className="mt-8 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/25">
          <span className="h-px w-8 bg-white/10" />
          <Link href="/personality" className="inline-flex items-center gap-1 transition-colors hover:text-white/60">
            Want more? Meet your full personality <ArrowRight className="size-3" />
          </Link>
          <span className="h-px w-8 bg-white/10" />
        </div>
      </div>
    </AppScene>
  );
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.66 6.34l1.41-1.41" />
    </svg>
  );
}
