"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AppScene, AppTopBar } from "@/components/layout/app-shell";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import type { QuizPack } from "@/lib/quiz/packs";

export default function PackPlayClient({ pack }: { pack: QuizPack }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [answers, setAnswers] = useState<number[]>(() => pack.questions.map(() => -1));
  const [submitting, setSubmitting] = useState(false);

  const total = pack.questions.length;
  const answeredCount = useMemo(() => answers.filter((a) => a >= 0).length, [answers]);
  const done = answeredCount === total;

  const pick = (qi: number, oi: number) =>
    setAnswers((list) => list.map((a, i) => (i === qi ? oi : a)));

  const start = async () => {
    if (!name.trim()) return toast.error("Enter your name so friends know who they're guessing.");
    if (!done) return toast.error(`Answer all ${total} questions first.`);
    setSubmitting(true);
    try {
      const res = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creatorName: name.trim(),
          title: `${pack.emoji} ${pack.title}`,
          questions: pack.questions.map((q, i) => ({
            text: q.text,
            options: q.options,
            correctIndex: answers[i],
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Something went wrong. Try again.");
        setSubmitting(false);
        return;
      }
      toast.success("Quiz created! Share the code with your friends.");
      router.push(data.url);
    } catch {
      toast.error("Network error — check your connection and try again.");
      setSubmitting(false);
    }
  };

  return (
    <AppScene accent="amber">
      <AppTopBar backHref="/quiz/pack" backLabel="All packs" />

      <div className="mx-auto mt-10 max-w-3xl">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-white/[0.035] p-7 text-center backdrop-blur-2xl md:p-10">
            <div aria-hidden className="absolute -right-20 -top-24 size-72 rounded-full bg-amber-500/25 blur-[100px]" />
            <div aria-hidden className="absolute -bottom-24 -left-20 size-72 rounded-full bg-rose-500/20 blur-[100px]" />
            <div className="relative mx-auto grid size-20 place-items-center rounded-[1.75rem] bg-gradient-to-br from-amber-400/25 to-rose-400/10 text-4xl ring-1 ring-white/15">
              {pack.emoji}
            </div>
            <h1 className="relative mt-5 font-display text-4xl font-bold tracking-tight md:text-5xl">
              {pack.title}
            </h1>
            <p className="relative mx-auto mt-3 max-w-md text-sm leading-relaxed text-white/50">
              {pack.description} Tap the answer that&apos;s{" "}
              <span className="font-semibold text-white/80">true about you</span>.
            </p>
            <div className="relative mx-auto mt-6 flex max-w-sm items-center gap-3">
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 shadow-[0_0_18px_rgba(251,146,60,0.5)]"
                  animate={{ width: `${(answeredCount / total) * 100}%` }}
                  transition={{ type: "spring", stiffness: 180, damping: 26 }}
                />
              </div>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-bold tabular-nums text-white/60">
                {answeredCount}/{total}
              </span>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.05} className="mt-4">
          <div className="rounded-3xl border border-white/10 bg-white/[0.035] p-5 backdrop-blur-xl">
            <Label htmlFor="pack-name" className="text-xs uppercase tracking-[0.16em] text-white/40">
              Your name
            </Label>
            <Input
              id="pack-name"
              value={name}
              maxLength={40}
              placeholder="e.g. Alite"
              onChange={(e) => setName(e.target.value)}
              className="mt-2 h-12 rounded-xl border-white/10 bg-white/[0.05] text-white placeholder:text-white/20 focus-visible:border-amber-400/50 focus-visible:ring-amber-400/20"
            />
          </div>
        </Reveal>

        <Stagger className="mt-6 space-y-4" stagger={0.05}>
          {pack.questions.map((q, qi) => (
            <StaggerItem key={qi}>
              <div className="rounded-3xl border border-white/10 bg-white/[0.035] p-5 backdrop-blur-xl transition-colors hover:border-white/15 md:p-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-white/40">
                    <span className="text-amber-300">{String(qi + 1).padStart(2, "0")}</span>
                    Question
                  </span>
                  {answers[qi] >= 0 && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="inline-flex items-center gap-1 rounded-full bg-emerald-400/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300"
                    >
                      <Check className="size-3" /> picked
                    </motion.span>
                  )}
                </div>
                <p className="mt-3 font-semibold leading-snug md:text-lg">{q.text}</p>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {q.options.map((opt, oi) => {
                    const active = answers[qi] === oi;
                    return (
                      <motion.button
                        key={oi}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => pick(qi, oi)}
                        className={cn(
                          "flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all",
                          active
                            ? "border-amber-400/60 bg-amber-400/15 ring-2 ring-amber-400/20"
                            : "border-white/10 bg-white/[0.02] hover:border-white/25 hover:bg-white/[0.05]"
                        )}
                      >
                        <span
                          className={cn(
                            "grid size-8 shrink-0 place-items-center rounded-xl border text-xs font-bold transition-colors",
                            active
                              ? "border-transparent bg-gradient-to-br from-amber-400 to-rose-400 text-black"
                              : "border-white/10 bg-white/[0.04] text-white/40"
                          )}
                        >
                          {String.fromCharCode(65 + oi)}
                        </span>
                        <span className="text-sm font-medium leading-snug text-white/85">{opt}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </StaggerItem>
          ))}
        </Stagger>

        <div className="sticky bottom-4 z-20 mt-8">
          <div className="rounded-2xl border border-white/10 bg-black/60 p-3 shadow-2xl shadow-black/50 backdrop-blur-2xl">
            <Button
              onClick={start}
              disabled={submitting || !done || !name.trim()}
              className="h-13 w-full rounded-xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 text-base font-bold text-black hover:from-amber-300 hover:via-orange-300 hover:to-rose-300"
            >
              <Sparkles className="mr-2 size-5" />
              {done ? "Start the game & get the code" : `Answer ${total - answeredCount} more`}
              <ArrowRight className="ml-2 size-4" />
            </Button>
          </div>
        </div>
      </div>
    </AppScene>
  );
}
