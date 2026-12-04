"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { QUESTIONS, MCQ_COUNT, TOTAL_COUNT } from "@/lib/personality/questions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AppScene, AppTopBar } from "@/components/layout/app-shell";
import { ArrowLeft, ArrowRight, Brain, Sparkles, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

type Phase = "intro" | "quiz" | "open" | "loading";

const LOADING_MESSAGES = [
  "Reading your choices...",
  "Mapping your social energy...",
  "Measuring your decision style...",
  "Calibrating conflict style...",
  "Reading between the lines...",
  "Finding your strengths...",
  "Writing your personality report...",
];

const PREVIEW_DIMENSIONS = [
  { label: "Empathy", score: 88, color: "from-rose-400 to-pink-300" },
  { label: "Curiosity", score: 92, color: "from-teal-400 to-cyan-300" },
  { label: "Ambition", score: 74, color: "from-amber-400 to-orange-300" },
  { label: "Risk", score: 46, color: "from-sky-400 to-blue-300" },
];

export default function PersonalityTestClient() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("intro");
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [loadingMsg, setLoadingMsg] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const mcqs = useMemo(() => QUESTIONS.filter((q) => q.type === "mcq"), []);
  const opens = useMemo(() => QUESTIONS.filter((q) => q.type === "open"), []);

  const current = mcqs[index];
  const answered = Object.keys(answers).length;
  const progress = Math.round((answered / TOTAL_COUNT) * 100);
  const answerForCurrent = current ? answers[current.id] : undefined;

  const startQuiz = () => {
    const trimmed = name.trim();
    if (!trimmed) return setNameError("Your name is required so we can personalize the report.");
    if (trimmed.length > 40) return setNameError("Keep it under 40 characters.");
    setNameError(null);
    setPhase("quiz");
  };

  const pick = (qid: string, value: string) => {
    const next = { ...answers, [qid]: value };
    setAnswers(next);
    if (index < mcqs.length - 1) {
      setTimeout(() => setIndex((i) => i + 1), 180);
    } else {
      setPhase("open");
    }
  };

  const submit = async () => {
    setSubmitting(true);
    setPhase("loading");
    const timer = setInterval(
      () => setLoadingMsg((m) => (m + 1) % LOADING_MESSAGES.length),
      1600
    );
    try {
      const res = await fetch("/api/assessments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), answers }),
      });
      const data = await res.json();
      clearInterval(timer);
      if (!res.ok) {
        toast.error(data.error ?? "Something went wrong. Try again.");
        setPhase("open");
        setSubmitting(false);
        return;
      }
      toast.success("Your personality report is ready!");
      router.push(data.url);
    } catch {
      clearInterval(timer);
      toast.error("Network error — check your connection and try again.");
      setPhase("open");
      setSubmitting(false);
    }
  };

  return (
    <AppScene accent="teal">
      <AppTopBar
        backLabel="Home"
        right={
          <span className="hidden rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white/40 sm:inline-flex">
            15 dimensions · 3 min
          </span>
        }
      />

      <div className="mx-auto mt-10 max-w-6xl">
        <AnimatePresence mode="wait">
          {phase === "intro" && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.35 }}
              className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]"
            >
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-teal-400/20 bg-teal-400/10 px-4 py-1.5 text-xs font-semibold text-teal-200">
                  <Sparkles className="size-3.5" /> Personality test
                </span>
                <h1 className="mt-6 font-display text-5xl font-bold leading-[0.95] tracking-tight md:text-7xl">
                  What&apos;s your
                  <br />
                  <span className="text-gradient">personality?</span>
                </h1>
                <p className="mt-6 max-w-lg text-base leading-relaxed text-white/55">
                  Answer {MCQ_COUNT} short scenarios and a few optional prompts. We score 15
                  dimensions, then write a report that sounds like a person — not a label.
                </p>

                <div className="mt-8 flex flex-wrap gap-2">
                  {["No account", "No wrong answers", "AI-written report", "Shareable cards"].map(
                    (tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-white/55"
                      >
                        {tag}
                      </span>
                    )
                  )}
                </div>

                <div className="mt-10 grid grid-cols-3 gap-3">
                  {[
                    [String(MCQ_COUNT), "scenarios"],
                    ["15", "dimensions"],
                    ["~3", "minutes"],
                  ].map(([n, l]) => (
                    <div key={l} className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
                      <p className="font-display text-2xl font-bold text-teal-300">{n}</p>
                      <p className="mt-0.5 text-[10px] uppercase tracking-[0.15em] text-white/35">
                        {l}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="relative">
                <div aria-hidden className="absolute -inset-6 rounded-[3rem] bg-teal-500/10 blur-3xl" />
                <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.055] p-6 shadow-2xl shadow-black/40 backdrop-blur-2xl md:p-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/40">
                        Sample report
                      </p>
                      <p className="mt-2 font-display text-2xl font-bold">The Quiet Storm</p>
                    </div>
                    <span className="grid size-12 place-items-center rounded-full border border-teal-300/30 bg-teal-400/15 text-lg">
                      🧠
                    </span>
                  </div>

                  <div className="mt-7 space-y-4">
                    {PREVIEW_DIMENSIONS.map((d, i) => (
                      <div key={d.label}>
                        <div className="mb-1.5 flex items-center justify-between text-xs">
                          <span className="text-white/50">{d.label}</span>
                          <span className="font-bold tabular-nums">{d.score}</span>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                          <motion.div
                            className={cn("h-full rounded-full bg-gradient-to-r", d.color)}
                            initial={{ width: 0 }}
                            animate={{ width: `${d.score}%` }}
                            transition={{ duration: 1, delay: 0.3 + i * 0.1, ease: "easeOut" }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-7 rounded-2xl border border-white/10 bg-black/20 p-4">
                    <Label htmlFor="pname" className="text-xs uppercase tracking-[0.18em] text-white/40">
                      Your name
                    </Label>
                    <Input
                      id="pname"
                      placeholder="e.g. Alite"
                      value={name}
                      maxLength={40}
                      autoFocus
                      onChange={(e) => setName(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && startQuiz()}
                      className="mt-2 h-12 rounded-xl border-white/10 bg-white/[0.06] text-base text-white placeholder:text-white/25 focus-visible:border-teal-400/50 focus-visible:ring-teal-400/20"
                    />
                    {nameError && <p className="mt-1.5 text-xs text-rose-300">{nameError}</p>}
                    <Button
                      onClick={startQuiz}
                      className="mt-4 h-12 w-full rounded-xl bg-gradient-to-r from-teal-400 via-emerald-400 to-cyan-400 text-base font-bold text-black hover:from-teal-300 hover:via-emerald-300 hover:to-cyan-300"
                    >
                      Start the test <ArrowRight className="ml-2 size-4" />
                    </Button>
                    <p className="mt-3 text-center text-[10px] text-white/25">
                      No signup. Your name is just for the report.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {phase === "quiz" && current && (
            <motion.div
              key={`q-${index}`}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="mx-auto max-w-3xl"
            >
              <div className="mb-8">
                <div className="mb-3 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">
                  <span className="text-teal-300">{current.section}</span>
                  <span>
                    {index + 1} / {mcqs.length}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-teal-400 via-emerald-400 to-cyan-400 shadow-[0_0_20px_rgba(45,212,191,0.6)]"
                    animate={{ width: `${(index / mcqs.length) * 100}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>

              <h2 className="min-h-[4.5rem] font-display text-3xl font-bold leading-tight tracking-tight md:text-4xl">
                {current.text}
              </h2>

              <div className="mt-9 space-y-3">
                {current.options.map((opt, i) => (
                  <motion.button
                    key={opt.key}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.06 * i }}
                    onClick={() => pick(current.id, opt.key)}
                    className={cn(
                      "group flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all md:p-5",
                      answerForCurrent === opt.key
                        ? "border-teal-300/60 bg-teal-400/15 ring-2 ring-teal-400/30"
                        : "border-white/10 bg-white/[0.04] hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.07]"
                    )}
                  >
                    <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-teal-400/30 to-emerald-400/10 text-xl ring-1 ring-white/10">
                      {opt.emoji}
                    </span>
                    <span className="font-medium leading-snug text-white/90 md:text-lg">
                      {opt.label}
                    </span>
                    <ArrowRight className="ml-auto size-4 shrink-0 text-white/20 transition-all group-hover:translate-x-0.5 group-hover:text-teal-300" />
                  </motion.button>
                ))}
              </div>

              <div className="mt-8 flex items-center justify-between">
                <Button
                  variant="ghost"
                  onClick={() => setIndex((i) => Math.max(0, i - 1))}
                  disabled={index === 0}
                  className="rounded-full text-white/55 hover:bg-white/10 hover:text-white"
                >
                  <ArrowLeft className="mr-2 size-4" /> Back
                </Button>
                <span className="text-xs text-white/35">
                  {progress}% complete · {answered}/{TOTAL_COUNT}
                </span>
              </div>
            </motion.div>
          )}

          {phase === "open" && (
            <motion.div
              key="open"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="mx-auto max-w-3xl"
            >
              <div className="mb-8 text-center">
                <p className="eyebrow">Almost there</p>
                <h2 className="mt-3 font-display text-3xl font-bold tracking-tight md:text-5xl">
                  A little more <span className="text-gradient">about you.</span>
                </h2>
                <p className="mx-auto mt-3 max-w-md text-sm text-white/50">
                  Six optional prompts. They help the AI write a warmer, more personal report.
                </p>
              </div>

              <div className="space-y-4">
                {opens.map((q, i) => (
                  <div
                    key={q.id}
                    className="rounded-3xl border border-white/[0.08] bg-white/[0.035] p-5 backdrop-blur-xl md:p-6"
                  >
                    <div className="flex items-start gap-3">
                      <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-[11px] font-bold text-teal-300">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <Label htmlFor={`open-${q.id}`} className="text-base font-semibold leading-snug">
                        {q.text}
                      </Label>
                    </div>
                    <Textarea
                      id={`open-${q.id}`}
                      placeholder={q.placeholder}
                      value={answers[q.id] ?? ""}
                      maxLength={q.maxLength}
                      rows={2}
                      onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                      className="mt-3 resize-y rounded-xl border-white/10 bg-white/[0.04] text-sm text-white placeholder:text-white/25 focus-visible:border-teal-400/50 focus-visible:ring-teal-400/20"
                    />
                    <div className="mt-1 text-right text-[10px] text-white/25">
                      {q.maxLength ? `${(answers[q.id] ?? "").length}/${q.maxLength}` : ""}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button
                  variant="outline"
                  onClick={() => setPhase("quiz")}
                  className="h-12 rounded-full border-white/15 bg-transparent px-5 text-white hover:bg-white/10 hover:text-white"
                >
                  <ArrowLeft className="mr-2 size-4" /> Back
                </Button>
                <Button
                  onClick={submit}
                  disabled={submitting}
                  className="h-12 flex-1 rounded-full bg-gradient-to-r from-teal-400 via-emerald-400 to-cyan-400 text-base font-bold text-black hover:from-teal-300 hover:via-emerald-300 hover:to-cyan-300"
                >
                  <Sparkles className="mr-2 size-4" /> Build my personality report
                </Button>
              </div>
            </motion.div>
          )}

          {phase === "loading" && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="relative mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center text-center"
            >
              <div className="relative grid size-40 place-items-center">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 rounded-full border border-white/10 border-t-teal-400 border-r-emerald-400"
                />
                <motion.div
                  animate={{ rotate: -360 }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-5 rounded-full border border-white/10 border-b-cyan-400 border-l-sky-400"
                />
                <div className="grid size-20 place-items-center rounded-full bg-teal-400/10 text-3xl ring-1 ring-teal-400/20">
                  <Brain className="size-9 text-teal-300" />
                </div>
              </div>
              <AnimatePresence mode="wait">
                <motion.p
                  key={loadingMsg}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="mt-9 font-display text-2xl font-semibold md:text-3xl"
                >
                  {LOADING_MESSAGES[loadingMsg]}
                </motion.p>
              </AnimatePresence>
              <p className="mt-3 flex items-center gap-1.5 text-sm text-white/40">
                <Zap className="size-4 text-teal-300" /> Reading your {answered} answers...
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppScene>
  );
}
