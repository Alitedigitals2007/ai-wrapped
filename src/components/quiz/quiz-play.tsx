"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AppScene, AppTopBar } from "@/components/layout/app-shell";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Crown,
  Loader2,
  RefreshCw,
  Share2,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface PlayQuestion {
  text: string;
  options: string[];
}

interface LeaderboardRow {
  playerName: string;
  score: number;
  total: number;
  createdAt: string;
}

type Phase = "start" | "play" | "done";

function CountUp({ value }: { value: number }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let raf = 0;
    const started = performance.now();
    const duration = 900;
    const tick = (now: number) => {
      const p = Math.min(1, (now - started) / duration);
      setDisplay(Math.round(value * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{display}</>;
}

export default function QuizPlayClient({
  code,
  creatorName,
  title,
  questions,
}: {
  code: string;
  creatorName: string;
  title: string;
  questions: PlayQuestion[];
}) {
  const [phase, setPhase] = useState<Phase>("start");
  const [playerName, setPlayerName] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    score: number;
    total: number;
    results: { correct: boolean; correctIndex: number }[];
  } | null>(null);
  const [leaderboard, setLeaderboard] = useState<LeaderboardRow[]>([]);
  const [loadingBoard, setLoadingBoard] = useState(false);

  const loadBoard = async () => {
    setLoadingBoard(true);
    try {
      const res = await fetch(`/api/quiz/${code}`);
      if (res.ok) {
        const data = await res.json();
        setLeaderboard(data.leaderboard ?? []);
      }
    } catch {
      /* non-fatal */
    } finally {
      setLoadingBoard(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      setLoadingBoard(true);
      try {
        const res = await fetch(`/api/quiz/${code}`);
        if (!res.ok) return;
        const data = await res.json();
        if (!cancelled) setLeaderboard(data.leaderboard ?? []);
      } catch {
        /* non-fatal */
      } finally {
        if (!cancelled) setLoadingBoard(false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [code]);

  const current = questions[index];
  const answerForCurrent = answers[index];

  const start = () => {
    const trimmed = playerName.trim();
    if (!trimmed) return setNameError("Enter your name so we can put it on the board.");
    if (trimmed.length > 40) return setNameError("Keep it under 40 characters.");
    setNameError(null);
    setAnswers([]);
    setIndex(0);
    setPhase("play");
  };

  const pick = (oi: number) => {
    const next = [...answers];
    next[index] = oi;
    setAnswers(next);
    if (index < questions.length - 1) {
      setTimeout(() => setIndex((i) => i + 1), 180);
    }
  };

  const submit = async () => {
    setSubmitting(true);
    try {
      const res = await fetch(`/api/quiz/${code}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ playerName: playerName.trim(), answers }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Something went wrong. Try again.");
        setSubmitting(false);
        return;
      }
      setResult(data);
      setPhase("done");
      loadBoard();
    } catch {
      toast.error("Network error — check your connection and try again.");
      setSubmitting(false);
    }
  };

  const share = async () => {
    const url = `${window.location.origin}/quiz/${code}`;
    const text = `I just scored ${result?.score}/${result?.total} on ${creatorName}'s quiz. Think you can beat me? 🏆`;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${title} — by ${creatorName}`, text, url });
        return;
      } catch {
        /* cancelled */
      }
    }
    try {
      await navigator.clipboard.writeText(`${text} → ${url}`);
      toast.success("Challenge copied to clipboard!");
    } catch {
      toast.error("Couldn't copy automatically.");
    }
  };

  const scorePct = result ? Math.round((result.score / result.total) * 100) : 0;
  const verdict =
    result == null
      ? ""
      : scorePct >= 80
        ? `You know ${creatorName} scary well. 👑`
        : scorePct >= 50
          ? `You've got a good read on ${creatorName}. 🔥`
          : scorePct >= 30
            ? `Close, but there's more to ${creatorName}. 🙂`
            : `Uh oh — ${creatorName} is basically a mystery to you. 😅`;
  const best =
    leaderboard.length && leaderboard[0]?.score === result?.score
      ? leaderboard.every((r) => r.score <= (result?.score ?? 0))
      : false;

  return (
    <AppScene accent="amber">
      <AppTopBar
        backLabel="Home"
        right={
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white/40">
            {questions.length} questions
          </span>
        }
      />

      <div className="mx-auto mt-10 max-w-2xl">
        <AnimatePresence mode="wait">
          {phase === "start" && (
            <motion.div
              key="start"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-white/[0.035] p-7 text-center backdrop-blur-2xl md:p-10">
                <div aria-hidden className="absolute -right-20 -top-24 size-72 rounded-full bg-amber-500/25 blur-[100px]" />
                <div aria-hidden className="absolute -bottom-24 -left-20 size-72 rounded-full bg-rose-500/20 blur-[100px]" />
                <div className="relative mx-auto grid size-20 place-items-center rounded-[1.75rem] bg-gradient-to-br from-amber-400/25 to-rose-400/10 text-4xl ring-1 ring-white/15">
                  👀
                </div>
                <p className="relative mt-6 text-[10px] font-bold uppercase tracking-[0.3em] text-amber-200/80">
                  {creatorName}&apos;s quiz
                </p>
                <h1 className="relative mt-2 font-display text-4xl font-bold tracking-tight md:text-5xl">
                  {title}
                </h1>
                <p className="relative mx-auto mt-3 max-w-md text-sm leading-relaxed text-white/50">
                  {questions.length} questions about {creatorName}. Answer them the way you think{" "}
                  {creatorName} would — highest score takes the crown. 👑
                </p>

                <div className="relative mt-8 rounded-2xl border border-white/10 bg-black/20 p-4 text-left">
                  <Label htmlFor="pname" className="text-xs uppercase tracking-[0.16em] text-white/40">
                    Your name
                  </Label>
                  <Input
                    id="pname"
                    value={playerName}
                    maxLength={40}
                    placeholder="e.g. Tunde"
                    autoFocus
                    onChange={(e) => setPlayerName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && start()}
                    className="mt-2 h-12 rounded-xl border-white/10 bg-white/[0.05] text-lg text-white placeholder:text-white/20 focus-visible:border-amber-400/50 focus-visible:ring-amber-400/20"
                  />
                  {nameError && <p className="mt-1.5 text-xs text-rose-300">{nameError}</p>}
                  <Button
                    onClick={start}
                    className="mt-4 h-12 w-full rounded-xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 text-base font-bold text-black hover:from-amber-300 hover:via-orange-300 hover:to-rose-300"
                  >
                    Start the quiz <ArrowRight className="ml-2 size-4" />
                  </Button>
                </div>
              </div>

              <Leaderboard
                rows={leaderboard}
                loading={loadingBoard}
                creatorName={creatorName}
                onRefresh={loadBoard}
                highlightName={null}
              />
            </motion.div>
          )}

          {phase === "play" && current && (
            <motion.div
              key="play"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="mb-8">
                <div className="mb-3 flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.18em] text-white/40">
                  <span className="text-amber-300">
                    Question {index + 1} of {questions.length}
                  </span>
                  <span>{answers.filter((a) => a !== undefined).length} answered</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 shadow-[0_0_20px_rgba(251,146,60,0.5)]"
                    initial={false}
                    animate={{
                      width: `${((index + (answerForCurrent !== undefined ? 1 : 0)) / questions.length) * 100}%`,
                    }}
                    transition={{ type: "spring", stiffness: 160, damping: 24 }}
                  />
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: 30 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -30 }}
                  transition={{ duration: 0.22 }}
                >
                  <h2 className="font-display text-3xl font-bold leading-tight tracking-tight md:text-4xl">
                    {current.text}
                  </h2>

                  <div className="mt-8 space-y-3">
                    {current.options.map((opt, oi) => {
                      const active = answerForCurrent === oi;
                      return (
                        <motion.button
                          key={oi}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.05 * oi }}
                          onClick={() => pick(oi)}
                          className={cn(
                            "group flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all md:p-5",
                            active
                              ? "border-amber-400/60 bg-amber-400/15 ring-2 ring-amber-400/20"
                              : "border-white/10 bg-white/[0.04] hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/[0.07]"
                          )}
                        >
                          <span
                            className={cn(
                              "grid size-10 shrink-0 place-items-center rounded-xl border text-sm font-bold",
                              active
                                ? "border-transparent bg-gradient-to-br from-amber-400 to-rose-400 text-black"
                                : "border-white/10 bg-white/[0.04] text-white/40"
                            )}
                          >
                            {String.fromCharCode(65 + oi)}
                          </span>
                          <span className="font-medium leading-snug text-white/90 md:text-lg">{opt}</span>
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="mt-8 flex items-center justify-between">
                <Button
                  variant="ghost"
                  onClick={() => setIndex((i) => Math.max(0, i - 1))}
                  disabled={index === 0}
                  className="rounded-full text-white/55 hover:bg-white/10 hover:text-white"
                >
                  <ArrowLeft className="mr-2 size-4" /> Back
                </Button>
                {index === questions.length - 1 ? (
                  <Button
                    onClick={submit}
                    disabled={submitting || answers.filter((a) => a !== undefined).length < questions.length}
                    className="h-12 rounded-full bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 px-6 font-bold text-black"
                  >
                    {submitting ? <Loader2 className="size-4 animate-spin" /> : "See my score 🏆"}
                  </Button>
                ) : (
                  <span className="text-xs text-white/35">
                    {answers.filter((a) => a !== undefined).length}/{questions.length} answered
                  </span>
                )}
              </div>
            </motion.div>
          )}

          {phase === "done" && result && (
            <motion.div
              key="done"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-white/[0.035] px-6 py-10 text-center backdrop-blur-2xl">
                <div aria-hidden className="absolute left-1/2 top-0 size-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-500/20 blur-[100px]" />
                <motion.div
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 200, damping: 16 }}
                  className={cn(
                    "relative mx-auto grid size-28 place-items-center rounded-full border-4 text-5xl shadow-2xl",
                    scorePct >= 80
                      ? "border-amber-300/60 bg-gradient-to-br from-amber-400 to-yellow-300 shadow-amber-500/40"
                      : scorePct >= 50
                        ? "border-orange-300/60 bg-gradient-to-br from-orange-400 to-rose-300 shadow-orange-500/40"
                        : "border-teal-300/60 bg-gradient-to-br from-teal-400 to-emerald-300 shadow-teal-500/40"
                  )}
                >
                  {best ? "👑" : scorePct >= 50 ? "🔥" : "🙃"}
                </motion.div>
                <p className="relative mt-6 font-display text-6xl font-bold tabular-nums">
                  <CountUp value={result.score} />
                  <span className="text-3xl text-white/30">/{result.total}</span>
                </p>
                <p className="relative mt-2 font-display text-xl font-semibold">{verdict}</p>
                <p className="relative mt-1 text-xs uppercase tracking-[0.2em] text-white/35">
                  {scorePct}% match
                </p>
                {best && (
                  <p className="relative mt-2 text-sm font-semibold text-amber-300">
                    You&apos;re currently top of the leaderboard!
                  </p>
                )}
              </div>

              <div className="mt-5 rounded-3xl border border-white/10 bg-white/[0.03] p-5">
                <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.22em] text-white/40">
                  What you got right
                </p>
                <div className="space-y-2">
                  {questions.map((q, i) => {
                    const r = result.results[i];
                    return (
                      <motion.div
                        key={q.text}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.05 * i }}
                        className={cn(
                          "flex items-start gap-3 rounded-xl border px-3 py-2.5 text-sm",
                          r?.correct
                            ? "border-emerald-400/15 bg-emerald-400/[0.08]"
                            : "border-rose-400/15 bg-rose-400/[0.08]"
                        )}
                      >
                        {r?.correct ? (
                          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-400" />
                        ) : (
                          <XCircle className="mt-0.5 size-4 shrink-0 text-rose-400" />
                        )}
                        <div className="min-w-0">
                          <p className="font-medium leading-snug">{q.text}</p>
                          <p className="mt-0.5 text-xs text-white/35">
                            Your pick: {q.options[answers[i]]} · {creatorName} picked:{" "}
                            <span className="font-semibold text-white/70">
                              {q.options[r?.correctIndex ?? 0]}
                            </span>
                          </p>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                <Button
                  onClick={share}
                  className="h-12 flex-1 rounded-full bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 font-bold text-black"
                >
                  <Share2 className="mr-2 size-4" /> Challenge friends
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setPhase("play")}
                  className="h-12 flex-1 rounded-full border-white/15 bg-transparent text-white hover:bg-white/10 hover:text-white"
                >
                  <RefreshCw className="mr-2 size-4" /> Try again
                </Button>
              </div>

              <Leaderboard
                rows={leaderboard}
                loading={loadingBoard}
                creatorName={creatorName}
                onRefresh={loadBoard}
                highlightName={playerName.trim()}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppScene>
  );
}

function Leaderboard({
  rows,
  loading,
  creatorName,
  onRefresh,
  highlightName,
}: {
  rows: LeaderboardRow[];
  loading: boolean;
  creatorName: string;
  onRefresh: () => void;
  highlightName: string | null;
}) {
  const medals = ["🥇", "🥈", "🥉"];
  return (
    <div className="mt-5 overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-5">
      <div className="mb-3 flex items-center justify-between">
        <p className="flex items-center gap-2 text-sm font-semibold">
          <Crown className="size-4 text-amber-300" /> Who knows {creatorName} best?
        </p>
        <button
          onClick={onRefresh}
          className="text-white/30 transition-colors hover:text-white"
          title="Refresh"
        >
          <RefreshCw className={cn("size-3.5", loading && "animate-spin")} />
        </button>
      </div>
      {rows.length === 0 ? (
        <p className="py-3 text-sm text-white/35">
          No scores yet. Be the first — and set the bar. 🎯
        </p>
      ) : (
        <div className="space-y-1.5">
          {rows.slice(0, 10).map((r, i) => {
            const isMe = highlightName && r.playerName.toLowerCase() === highlightName.toLowerCase();
            return (
              <motion.div
                key={`${r.playerName}-${r.createdAt}`}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.04 * i }}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-xl px-3 py-2",
                  isMe
                    ? "bg-amber-400/10 ring-1 ring-amber-400/30"
                    : "odd:bg-white/[0.03]"
                )}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span className="w-6 text-center text-base">{medals[i] ?? `${i + 1}.`}</span>
                  <span className="truncate text-sm font-medium">{r.playerName}</span>
                  {isMe && (
                    <span className="text-[9px] font-bold uppercase tracking-wider text-amber-300">
                      you
                    </span>
                  )}
                </div>
                <span className="font-display text-sm font-bold tabular-nums">
                  {r.score}/{r.total}
                </span>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
