"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import type { Analysis } from "@/lib/analysis/types";
import { SCORE_KEYS } from "@/lib/analysis/types";
import { AI_EMOJI } from "@/lib/analysis/prompt";
import type { PersonalityReport } from "@/lib/personality/types";
import type { DimensionScores } from "@/lib/personality/dimensions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AppScene, AppTopBar, PageHeading } from "@/components/layout/app-shell";
import { ArrowRight, Crown, Download, Share2, Loader2, Swords } from "lucide-react";
import { cn } from "@/lib/utils";

type Entry =
  | {
      type: "wrapped";
      id: string;
      username: string;
      aiUsed: string;
      code: string | null;
      analysis: Analysis;
    }
  | {
      type: "report";
      id: string;
      name: string;
      code: string | null;
      report: PersonalityReport;
      scores: DimensionScores;
    };

function ScoreBar({ value, max, winner = false }: { value: number; max: number; winner?: boolean }) {
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
      <motion.div
        className={cn(
          "h-full rounded-full bg-gradient-to-r",
          winner ? "from-amber-300 to-rose-300" : "from-teal-400 to-emerald-400"
        )}
        initial={{ width: 0 }}
        animate={{ width: max > 0 ? `${(value / max) * 100}%` : "0%" }}
        transition={{ duration: 0.9, ease: "easeOut" }}
      />
    </div>
  );
}

function PlayerCard({
  data,
  winner,
  side,
}: {
  data: Entry;
  winner: boolean;
  side: "left" | "right";
}) {
  const isReport = data.type === "report";
  const r = isReport ? data.report : null;
  const a = isReport ? null : data.analysis;
  const top = r ? [...r.highlights].sort((x, y) => y.score - x.score).slice(0, 6) : [];

  return (
    <motion.div
      initial={{ opacity: 0, x: side === "left" ? -30 : 30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, delay: side === "left" ? 0.1 : 0.18 }}
      className={cn(
        "relative overflow-hidden rounded-[2rem] border p-5 backdrop-blur-xl md:p-6",
        winner
          ? "border-amber-400/25 bg-gradient-to-b from-amber-400/[0.08] to-white/[0.02] shadow-2xl shadow-amber-900/20"
          : "border-white/10 bg-white/[0.035]"
      )}
    >
      {winner && (
        <div aria-hidden className="absolute -right-16 -top-20 size-52 rounded-full bg-amber-400/20 blur-[80px]" />
      )}

      <div className="relative text-center">
        <div
          className={cn(
            "mx-auto grid size-14 place-items-center rounded-2xl border text-2xl",
            winner
              ? "border-amber-300/40 bg-gradient-to-br from-amber-400/30 to-rose-400/10"
              : "border-white/15 bg-gradient-to-br from-teal-400/25 to-emerald-400/10"
          )}
        >
          {isReport ? "🧠" : AI_EMOJI[data.aiUsed] ?? "🤖"}
        </div>
        <h2 className="mt-4 font-display text-2xl font-bold tracking-tight md:text-3xl">
          {isReport ? data.name : data.username}
        </h2>
        <p className="mt-1 text-xs text-white/40">
          {isReport ? r?.archetype : data.aiUsed}
          {data.code && (
            <>
              {" · "}
              <span className="font-mono font-bold text-white/60">{data.code}</span>
            </>
          )}
        </p>
        {winner && (
          <motion.span
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.4, type: "spring", stiffness: 220, damping: 16 }}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-amber-300/30 bg-amber-400/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-amber-200"
          >
            <Crown className="size-3" /> Winner
          </motion.span>
        )}
      </div>

      {isReport && r ? (
        <>
          <div className="mt-5 rounded-2xl border border-white/10 bg-black/20 p-4">
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/35">Tagline</p>
            <p className="mt-1.5 text-sm italic leading-relaxed text-white/80">“{r.tagline}”</p>
          </div>

          <div className="mt-3 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
            <p className="mb-3 text-[10px] uppercase tracking-[0.2em] text-white/35">
              Top dimensions
            </p>
            <div className="space-y-3">
              {top.map((h) => (
                <div key={h.key}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-white/50">
                      {h.emoji} {h.label}
                    </span>
                    <span className="font-bold tabular-nums">{h.score}</span>
                  </div>
                  <ScoreBar value={h.score} max={100} winner={winner} />
                </div>
              ))}
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            {[
              ["Strengths", r.strengths.slice(0, 2).join(", ")],
              ["Growth", r.growthAreas.slice(0, 2).join(", ")],
              ["Careers", r.careers.slice(0, 2).join(", ")],
              ["Conflict", r.styles.conflict],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
                <p className="text-[9px] uppercase tracking-[0.15em] text-white/30">{label}</p>
                <p className="mt-1 text-xs font-semibold leading-snug text-white/80">{value}</p>
              </div>
            ))}
          </div>
        </>
      ) : a ? (
        <>
          <div className="mt-5 rounded-2xl border border-white/10 bg-black/20 p-4">
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/35">Overall</p>
            <p className="mt-1 font-display text-5xl font-bold text-gradient">{a.scores.overall}</p>
          </div>

          <div className="mt-3 rounded-2xl border border-white/10 bg-white/[0.02] p-4">
            <p className="mb-3 text-[10px] uppercase tracking-[0.2em] text-white/35">Scores</p>
            <div className="space-y-3">
              {SCORE_KEYS.map((s) => (
                <div key={s.key}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-white/50">{s.label}</span>
                    <span className="font-bold tabular-nums">{a.scores[s.key]}</span>
                  </div>
                  <ScoreBar value={a.scores[s.key]} max={100} winner={winner} />
                </div>
              ))}
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2">
            {[
              ["Personality", a.personality.personalityType],
              ["Archetype", a.personality.aiArchetype],
              ["Top Strength", a.strengths[0] ?? "—"],
              ["Top Interest", a.interests.topTopics[0] ?? "—"],
              ["Top Career", a.career.topMatch],
              ["Best Badge", a.achievements[0] ?? "—"],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
                <p className="text-[9px] uppercase tracking-[0.15em] text-white/30">{label}</p>
                <p className="mt-1 text-xs font-semibold leading-snug text-white/80">{value}</p>
              </div>
            ))}
          </div>
        </>
      ) : null}
    </motion.div>
  );
}

function winnerOf(a: Entry, b: Entry): number {
  if (a.type === "report" && b.type === "report") {
    const av = a.report.highlights.reduce((s, h) => s + h.score, 0);
    const bv = b.report.highlights.reduce((s, h) => s + h.score, 0);
    return av - bv;
  }
  if (a.type === "wrapped" && b.type === "wrapped") {
    return a.analysis.scores.overall - b.analysis.scores.overall;
  }
  const av = a.type === "wrapped" ? a.analysis.scores.overall : avgScore(a.report.highlights.map((h) => h.score));
  const bv = b.type === "wrapped" ? b.analysis.scores.overall : avgScore(b.report.highlights.map((h) => h.score));
  return av - bv;
}

function avgScore(nums: number[]): number {
  return nums.length ? nums.reduce((s, n) => s + n, 0) / nums.length : 0;
}

export default function CompareClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [meCode, setMeCode] = useState(searchParams.get("me") ?? "");
  const [themCode, setThemCode] = useState(searchParams.get("them") ?? "");
  const [me, setMe] = useState<Entry | null>(null);
  const [them, setThem] = useState<Entry | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const run = async () => {
      if (!meCode || !themCode) return;
      setLoading(true);
      setError(null);
      const load = async (code: string): Promise<Entry | null> => {
        const res = await fetch(`/api/lookup?code=${encodeURIComponent(code)}`);
        if (res.status === 404) return null;
        if (!res.ok) throw new Error("load failed");
        return res.json();
      };
      try {
        const [m, t] = await Promise.all([
          load(meCode.toUpperCase()),
          load(themCode.toUpperCase()),
        ]);
        if (!m || !t) {
          const missing = !m ? meCode : themCode;
          setError(`No wrap or report found with code "${missing.toUpperCase()}". Double-check it.`);
          return;
        }
        setMe(m);
        setThem(t);
      } catch {
        setError("Couldn't load the results. Try again.");
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [meCode, themCode]);

  const start = () => {
    if (meCode.trim().length < 4 || themCode.trim().length < 4) {
      toast.error("Enter both codes first.");
      return;
    }
    setMe(null);
    setThem(null);
    router.replace(`/compare?me=${meCode.toUpperCase()}&them=${themCode.toUpperCase()}`);
  };

  const winner = me && them ? winnerOf(me, them) : 0;

  return (
    <AppScene accent="teal">
      <AppTopBar backLabel="Home" />

      <div className="mx-auto mt-10 max-w-5xl">
        <PageHeading
          eyebrow="Head-to-head"
          title={
            <>
              Personality <span className="text-gradient">battle.</span>
            </>
          }
          subtitle="Enter two codes — Wrapped or personality reports — and see who comes out on top."
        />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mx-auto mt-9 max-w-3xl rounded-3xl border border-white/10 bg-white/[0.04] p-4 backdrop-blur-xl md:p-5"
        >
          <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
            <div className="flex-1">
              <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.2em] text-white/30">
                Your code
              </label>
              <Input
                value={meCode}
                onChange={(e) => setMeCode(e.target.value.toUpperCase())}
                placeholder="ABC123"
                maxLength={6}
                className="h-13 rounded-xl border-white/10 bg-white/[0.04] text-center font-mono text-base uppercase tracking-[0.25em] text-white placeholder:text-white/20 focus-visible:border-teal-400/50 focus-visible:ring-teal-400/20"
              />
            </div>
            <span className="mx-auto mt-1 grid size-10 shrink-0 place-items-center rounded-full border border-white/15 bg-gradient-to-br from-teal-400/20 to-rose-400/20 font-display text-xs font-black text-white/80 sm:mt-6">
              VS
            </span>
            <div className="flex-1">
              <label className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.2em] text-white/30">
                Friend&apos;s code
              </label>
              <Input
                value={themCode}
                onChange={(e) => setThemCode(e.target.value.toUpperCase())}
                placeholder="XYZ789"
                maxLength={6}
                className="h-13 rounded-xl border-white/10 bg-white/[0.04] text-center font-mono text-base uppercase tracking-[0.25em] text-white placeholder:text-white/20 focus-visible:border-rose-400/50 focus-visible:ring-rose-400/20"
              />
            </div>
            <Button
              onClick={start}
              disabled={loading || meCode.trim().length < 4 || themCode.trim().length < 4}
              className="mt-1 h-13 shrink-0 rounded-xl bg-gradient-to-r from-teal-400 via-emerald-400 to-cyan-400 px-6 font-bold text-black hover:from-teal-300 hover:via-emerald-300 hover:to-cyan-300 sm:mt-6"
            >
              <Swords className="mr-1.5 size-4" /> Battle
            </Button>
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          {loading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20"
            >
              <div className="relative grid size-20 place-items-center">
                <Loader2 className="size-7 animate-spin text-teal-300" />
                <span className="absolute inset-0 rounded-full border border-teal-400/20 animate-ping" />
              </div>
              <p className="mt-4 text-sm text-white/35">Loading both auras...</p>
            </motion.div>
          )}

          {error && !loading && (
            <motion.div
              key="error"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mx-auto mt-10 max-w-lg rounded-3xl border border-rose-400/20 bg-rose-500/10 p-6 text-center"
            >
              <p className="text-sm text-rose-200">{error}</p>
              <Button
                variant="outline"
                className="mt-4 rounded-full border-white/15 bg-transparent text-white hover:bg-white/10 hover:text-white"
                onClick={() => setError(null)}
              >
                Try again
              </Button>
            </motion.div>
          )}

          {me && them && !loading && !error && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-10"
            >
              <p className="text-center text-[10px] font-bold uppercase tracking-[0.3em] text-white/30">
                Winner by overall score
              </p>
              <div className="relative mt-5 grid gap-4 md:grid-cols-2 md:gap-6">
                <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 hidden size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-[#0b0d14] font-display text-sm font-black text-white/70 shadow-xl md:grid">
                  VS
                </div>
                <PlayerCard data={me} winner={winner >= 0} side="left" />
                <PlayerCard data={them} winner={winner < 0} side="right" />
              </div>
              <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
                <Button
                  size="sm"
                  onClick={() => window.print()}
                  className="bg-gradient-to-r from-teal-400 via-emerald-400 to-cyan-400 text-black hover:from-teal-300 hover:via-emerald-300 hover:to-cyan-300"
                >
                  <Download className="mr-1.5 size-4" /> Save as PDF
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    const url = window.location.href;
                    const text = `Personality Battle: ${meCode} vs ${themCode} → ${url}`;
                    if (navigator.share) {
                      try {
                        await navigator.share({ title: "Personality Battle", text, url });
                        return;
                      } catch { /* cancelled */ }
                    }
                    await navigator.clipboard.writeText(text);
                    toast.success("Link copied!");
                  }}
                >
                  <Share2 className="mr-1.5 size-4" /> Share
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => router.replace("/compare")}
                >
                  <Swords className="mr-1.5 size-4" /> New Battle
                </Button>
              </div>
              <p className="mt-8 text-center text-[10px] uppercase tracking-[0.2em] text-white/20">
                Built by Alite · Personality Battle
              </p>
            </motion.div>
          )}

          {!me && !them && !loading && !error && (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="mx-auto mt-10 max-w-lg rounded-3xl border border-white/[0.08] bg-white/[0.025] p-6 text-center"
            >
              <p className="text-sm text-white/40">
                Tip: your report&apos;s code is on your share card.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2 text-xs">
                <Link
                  href="/personality"
                  className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-white/55 transition-colors hover:text-white"
                >
                  Take the test
                </Link>
                <Link
                  href="/generate"
                  className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-white/55 transition-colors hover:text-white"
                >
                  Make an AI Wrapped
                </Link>
                <span className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-teal-300">
                  <ArrowRight className="size-3.5" /> Then battle
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppScene>
  );
}
