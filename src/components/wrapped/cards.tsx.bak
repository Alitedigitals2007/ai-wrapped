"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Pause, Play, X } from "lucide-react";
import type { Analysis } from "@/lib/analysis/types";
import { SCORE_KEYS } from "@/lib/analysis/types";
import { cn } from "@/lib/utils";
import { WRAPPED_FEATURE_NAME } from "@/lib/brand";

type CardTheme = {
  accent: string;
};

export const THEME_AMBIENT: Record<string, string> = {
  welcome: "#7c3aed",
  personality: "#e11d48",
  thinking: "#0e7490",
  scores: "#1d4ed8",
  communication: "#047857",
  interests: "#ea580c",
  strengths: "#65a30d",
  fun: "#e11d48",
  achievements: "#d97706",
  career: "#0284c7",
  predictions: "#4f46e5",
  share: "#db2777",
};

const THEMES: Record<string, CardTheme> = {
  welcome: { accent: "#6d28d9" },
  personality: { accent: "#be123c" },
  thinking: { accent: "#0e7490" },
  scores: { accent: "#1d4ed8" },
  communication: { accent: "#047857" },
  interests: { accent: "#c2410c" },
  strengths: { accent: "#4d7c0f" },
  fun: { accent: "#be123c" },
  achievements: { accent: "#b45309" },
  career: { accent: "#0369a1" },
  predictions: { accent: "#4338ca" },
  share: { accent: "#be185d" },
};

export function CardShell({
  children,
  theme = "welcome",
  className,
}: {
  children: React.ReactNode;
  theme?: string;
  className?: string;
}) {
  const t = THEMES[theme] ?? THEMES.welcome;
  return (
    <div
      data-card-shell
      style={{ backgroundColor: t.accent }}
      className={cn(
        "relative h-full w-full overflow-hidden text-white",
        className
      )}
    >
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(155deg, rgba(255,255,255,0.12) 0%, transparent 38%, rgba(0,0,0,0.32) 100%)",
        }}
      />
      <div
        aria-hidden
        className="absolute -right-20 top-1/2 h-[170%] w-28 -translate-y-1/2 rotate-[22deg] bg-white/[0.07]"
      />
      <div
        aria-hidden
        className="absolute -right-8 top-1/2 h-[170%] w-2 -translate-y-1/2 rotate-[22deg] bg-black/20"
      />
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.9) 1px, transparent 1px)",
          backgroundSize: "16px 16px",
        }}
      />
      <div
        data-card-content
        style={{ paddingBottom: "var(--wrapped-bottom-space, 6rem)" }}
        className="relative flex h-full flex-col overflow-y-auto p-6 md:p-9"
      >
        {children}
      </div>
    </div>
  );
}

export function CardLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.24em] text-white/60">
      <span className="h-px w-6 bg-white/40" />
      {children}
    </div>
  );
}

function Tile({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border border-white/15 bg-black/20",
        className
      )}
    >
      {children}
    </div>
  );
}

function TileLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/50">
      {children}
    </div>
  );
}

function LevelDots({ level }: { level: string }) {
  const value =
    level.toLowerCase().includes("very high") || level.toLowerCase().includes("exceptional")
      ? 5
      : level.toLowerCase().includes("high")
        ? 4
        : level.toLowerCase().includes("moderate")
          ? 3
          : level.toLowerCase().includes("low") && level.toLowerCase().includes("very")
            ? 1
            : level.toLowerCase().includes("low")
              ? 2
              : 3;
  return (
    <div className="flex gap-1.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className={cn(
            "size-2 rounded-full",
            i <= value ? "bg-white" : "bg-white/25"
          )}
        />
      ))}
    </div>
  );
}

export function WelcomeCard({
  username,
  aiUsed,
  aiEmoji,
  date,
}: {
  username: string;
  aiUsed: string;
  aiEmoji: string;
  date: string;
}) {
  return (
    <CardShell theme="welcome">
      <div className="flex h-full flex-col justify-between py-2">
        <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-white/55">
          {WRAPPED_FEATURE_NAME} · {date}
        </p>
        <div className="text-center">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="mx-auto grid size-20 place-items-center rounded-xl border border-white/20 bg-black/20 text-4xl"
          >
            {aiEmoji}
          </motion.div>
          <h1 className="mt-7 font-display text-6xl md:text-7xl font-bold leading-none tracking-tighter text-white">
            {username}
          </h1>
          <div className="mx-auto mt-6 h-px w-14 bg-white/40" />
          <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.28em] text-white/60">
            Powered by {aiUsed}
          </p>
        </div>
        <p className="text-center font-mono text-[10px] uppercase tracking-[0.24em] text-white/40">
          Tap through to begin
        </p>
      </div>
    </CardShell>
  );
}

export function PersonalityCard({ analysis }: { analysis: Analysis }) {
  const p = analysis.personality;
  const traits: [string, string][] = [
    ["Confidence", p.confidenceLevel],
    ["Curiosity", p.curiosityLevel],
    ["Creativity", p.creativityLevel],
  ];
  return (
    <CardShell theme="personality">
      <CardLabel>Your Personality</CardLabel>
      <h2 className="mt-3 font-display text-[2.6rem] md:text-6xl font-bold leading-[0.95] tracking-tight">
        The <span className="card-pop">{p.personalityType}</span>
      </h2>
      <p className="mt-3 text-sm text-white/65">AI archetype — {p.aiArchetype}</p>
      <div className="mt-auto pt-10">
        {traits.map(([label, level]) => (
          <div
            key={label}
            className="flex items-center justify-between border-t border-white/15 py-4 last:border-b"
          >
            <span className="text-sm text-white/60">{label}</span>
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium">{level}</span>
              <LevelDots level={level} />
            </div>
          </div>
        ))}
      </div>
    </CardShell>
  );
}

export function ThinkingCard({ analysis }: { analysis: Analysis }) {
  const p = analysis.personality;
  const rows = [
    ["Thinking style", p.thinkingStyle],
    ["Decision style", p.decisionStyle],
    ["Leadership style", p.leadershipStyle],
    ["Learning style", p.learningStyle],
  ];
  return (
    <CardShell theme="thinking">
      <CardLabel>How You Think</CardLabel>
      <h2 className="mt-3 font-display text-[2.6rem] md:text-6xl font-bold leading-[0.95] tracking-tight">
        Your thinking <span className="card-pop">style</span>
      </h2>
      <div className="mt-6 border-t border-white/15">
        {rows.map(([label, value], i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 + i * 0.06, duration: 0.35, ease: "easeOut" }}
            className="border-b border-white/15 py-5"
          >
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/50">{label}</div>
            <div className="mt-1.5 font-display text-xl font-semibold leading-snug">{value}</div>
          </motion.div>
        ))}
      </div>
    </CardShell>
  );
}

export function ScoresCard({ analysis }: { analysis: Analysis }) {
  const { scores } = analysis;
  const dims = SCORE_KEYS.map((s) => ({ ...s, value: scores[s.key] }));
  const short: Record<string, string> = {
    "Problem Solving": "Problem",
    "Critical Thinking": "Critical",
    "Communication": "Comms",
  };
  return (
    <CardShell theme="scores">
      <CardLabel>Your Scores</CardLabel>
      <h2 className="mt-3 font-display text-[2.6rem] md:text-6xl font-bold leading-[0.95] tracking-tight">
        Out of <span className="card-pop">100</span>
      </h2>

      <div className="flex flex-1 items-center justify-center py-3">
        <div className="relative size-[19rem]">
          <svg viewBox="0 0 256 256" className="size-full">
            <g transform="translate(128,128)">
              {[0.2, 0.4, 0.6, 0.8, 1].map((r) => (
                <polygon
                  key={r}
                  points={dims.map((_, j) => {
                    const angle = (j * 2 * Math.PI) / dims.length - Math.PI / 2;
                    return `${104 * r * Math.cos(angle)},${104 * r * Math.sin(angle)}`;
                  }).join(" ")}
                  fill="none"
                  stroke="white"
                  strokeOpacity={0.1}
                  strokeWidth={1}
                />
              ))}
              <polygon
                points={dims.map((d, j) => {
                  const angle = (j * 2 * Math.PI) / dims.length - Math.PI / 2;
                  const radius = 104 * (d.value / 100);
                  return `${radius * Math.cos(angle)},${radius * Math.sin(angle)}`;
                }).join(" ")}
                fill="rgba(255,255,255,0.16)"
                stroke="white"
                strokeWidth={2}
                strokeLinejoin="round"
              />
              {dims.map((d, j) => {
                const angle = (j * 2 * Math.PI) / dims.length - Math.PI / 2;
                const cos = Math.cos(angle);
                const x = 120 * cos;
                const y = 120 * Math.sin(angle);
                const anchor = Math.abs(cos) < 0.2 ? "middle" : cos > 0 ? "end" : "start";
                return (
                  <text
                    key={d.key}
                    x={x}
                    y={y}
                    textAnchor={anchor}
                    dominantBaseline="middle"
                    className="fill-white/60"
                    style={{ fontFamily: "Geist Mono, monospace", fontSize: 8, letterSpacing: 0.8 }}
                  >
                    {short[d.label] ?? d.label}
                  </text>
                );
              })}
            </g>
          </svg>
          <div className="absolute inset-0 grid place-items-center text-center">
            <div>
              <div className="font-display text-6xl font-bold leading-none">{scores.overall}</div>
              <div className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.24em] text-white/50">
                Overall
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-6 gap-y-2 border-t border-white/15 pt-4">
        {dims.map((d) => (
          <div key={d.key} className="flex items-baseline justify-between gap-2 text-sm">
            <span className="truncate text-white/55">{d.label}</span>
            <span className="font-semibold tabular-nums">{d.value}</span>
          </div>
        ))}
      </div>
    </CardShell>
  );
}

export function CommunicationCard({ analysis }: { analysis: Analysis }) {
  const l = analysis.language;
  const styles: [string, string][] = [
    ["Vocabulary", l.vocabularyLevel],
    ["Writing style", l.writingStyle],
    ["Prompt style", l.promptStyle],
    ["Question style", l.questionStyle],
    ["Complexity", l.averageComplexity],
    ["Tone", analysis.personality.communicationStyle],
  ];
  return (
    <CardShell theme="communication">
      <CardLabel>How You Talk to AI</CardLabel>
      <h2 className="mt-3 font-display text-[2.6rem] md:text-6xl font-bold leading-[0.95] tracking-tight">
        Your voice<span className="card-pop">print</span>
      </h2>

      <div className="mt-6 space-y-2">
        <div className="rounded-lg bg-black/25 p-4">
          <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/45">#1 word</div>
          <div className="mt-1 font-display text-3xl font-bold leading-none">{l.mostUsedWord}</div>
        </div>
        <div className="rounded-lg border border-white/15 p-4">
          <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/45">Signature phrase</div>
          <div className="mt-1 text-lg font-medium italic leading-snug">
            &ldquo;{l.mostUsedPhrase}&rdquo;
          </div>
        </div>
        <div className="grid grid-cols-2 gap-x-5 pt-1">
          {styles.map(([label, value]) => (
            <div key={label} className="border-t border-white/15 py-3">
              <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/45">{label}</div>
              <div className="mt-0.5 text-sm font-semibold leading-snug">{value}</div>
            </div>
          ))}
        </div>
      </div>
    </CardShell>
  );
}

export function InterestsCard({ analysis }: { analysis: Analysis }) {
  const { interests } = analysis;
  return (
    <CardShell theme="interests">
      <CardLabel>Your Interests</CardLabel>
      <h2 className="mt-3 font-display text-[2.6rem] md:text-6xl font-bold leading-[0.95] tracking-tight">
        What you&apos;re <span className="card-pop">into</span>
      </h2>

      <div className="mt-7 flex flex-wrap gap-1.5">
        {interests.topTopics.map((t, i) => (
          <motion.span
            key={t}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.04 + i * 0.035, duration: 0.3, ease: "easeOut" }}
            className={cn(
              "rounded-md px-2.5 py-1.5 text-sm font-semibold",
              i < 4
                ? "bg-white text-black"
                : "border border-white/20 bg-black/15 text-white/80"
            )}
          >
            {t}
          </motion.span>
        ))}
      </div>

      <div className="mt-auto grid grid-cols-2 gap-3 pt-8">
        <Tile className="p-4">
          <TileLabel>Favorite domain</TileLabel>
          <div className="mt-1 font-display text-lg font-bold leading-snug">{interests.favoriteDomain}</div>
        </Tile>
        <Tile className="p-4">
          <TileLabel>Most discussed</TileLabel>
          <div className="mt-1 font-display text-lg font-bold leading-snug">{interests.mostDiscussedArea}</div>
        </Tile>
      </div>
    </CardShell>
  );
}

export function StrengthsCard({ analysis }: { analysis: Analysis }) {
  return (
    <CardShell theme="strengths">
      <CardLabel>Your Strengths</CardLabel>
      <h2 className="mt-3 font-display text-[2.6rem] md:text-6xl font-bold leading-[0.95] tracking-tight">
        What makes you <span className="card-pop">great</span>
      </h2>

      <div className="mt-6 border-t border-white/15">
        {analysis.strengths.map((s, i) => (
          <motion.div
            key={s}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 + i * 0.05, duration: 0.3, ease: "easeOut" }}
            className="flex items-start gap-4 border-b border-white/15 py-4"
          >
            <span className="font-mono text-[10px] leading-5 text-white/40">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="font-display text-lg font-semibold leading-snug">{s}</span>
          </motion.div>
        ))}
      </div>

      <div className="mt-auto pt-8">
        <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/45">
          Room to grow
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {analysis.improvement.map((imp) => (
            <span
              key={imp}
              className="rounded-md border border-white/20 bg-black/15 px-2.5 py-1 text-xs font-medium text-white/75"
            >
              {imp}
            </span>
          ))}
        </div>
      </div>
    </CardShell>
  );
}

export function FunFactsCard({ analysis }: { analysis: Analysis }) {
  const f = analysis.fun;
  const rows = [
    ["Signature prompt", f.signaturePrompt, "📝"],
    ["Biggest rabbit hole", f.biggestRabbitHole, "🐇"],
    ["Wildest question", f.wildestQuestion, "🤯"],
    ["Most creative moment", f.mostCreativeMoment, "🎨"],
    ["Funniest insight", f.funniestInsight, "😄"],
  ];
  return (
    <CardShell theme="fun">
      <CardLabel>Fun Facts</CardLabel>
      <h2 className="mt-3 font-display text-[2.6rem] md:text-6xl font-bold leading-[0.95] tracking-tight">
        The <span className="card-pop">fun</span> stuff
      </h2>
      <div className="mt-5 border-t border-white/15">
        {rows.map(([label, value, emoji], i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 + i * 0.05, duration: 0.3, ease: "easeOut" }}
            className="flex gap-4 border-b border-white/15 py-4"
          >
            <span className="text-lg leading-5 opacity-80">{emoji}</span>
            <div className="min-w-0">
              <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/45">{label}</div>
              <div className="mt-1 text-sm font-medium leading-snug">{value}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </CardShell>
  );
}

export function AchievementsCard({ analysis }: { analysis: Analysis }) {
  return (
    <CardShell theme="achievements">
      <CardLabel>Achievements Unlocked</CardLabel>
      <h2 className="mt-3 font-display text-[2.6rem] md:text-6xl font-bold leading-[0.95] tracking-tight">
        Your <span className="card-pop">badges</span>
      </h2>
      <div className="mt-7 grid grid-cols-2 gap-2">
        {analysis.achievements.map((a, i) => (
          <motion.div
            key={a}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06 + i * 0.05, duration: 0.3, ease: "easeOut" }}
            className="flex min-h-24 flex-col justify-between rounded-lg border border-white/15 bg-black/20 p-4"
          >
            <span className="font-mono text-[10px] text-white/35">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div className="mt-3">
              <span className="text-base">🏅</span>
              <div className="mt-1 text-sm font-semibold leading-tight">{a}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </CardShell>
  );
}

export function CareerCard({ analysis }: { analysis: Analysis }) {
  const c = analysis.career;
  const p = analysis.productivity;
  const matches = [
    { career: c.topMatch, score: 95 },
    { career: c.secondMatch, score: 88 },
    { career: c.thirdMatch, score: 82 },
  ];

  return (
    <CardShell theme="career">
      <CardLabel>Career Match</CardLabel>
      <h2 className="mt-3 font-display text-[2.6rem] md:text-6xl font-bold leading-[0.95] tracking-tight">
        Built for <span className="card-pop">this</span>
      </h2>

      <div className="mt-7 space-y-5">
        {matches.map((item, i) => (
          <motion.div
            key={item.career}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 + i * 0.07, duration: 0.35, ease: "easeOut" }}
          >
            <div className="flex items-baseline justify-between gap-3">
              <div className="flex min-w-0 items-baseline gap-3">
                <span className="font-mono text-[10px] text-white/35">0{i + 1}</span>
                <span className="truncate font-display text-xl font-bold">{item.career}</span>
              </div>
              <span className="font-mono text-[10px] tabular-nums text-white/55">{item.score}%</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/15">
              <motion.div
                className="h-full rounded-full bg-white"
                initial={{ width: 0 }}
                animate={{ width: `${item.score}%` }}
                transition={{ duration: 0.7, delay: 0.15 + i * 0.1, ease: "easeOut" }}
              />
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-auto grid grid-cols-2 gap-3 pt-8">
        <Tile className="p-4">
          <TileLabel>Hours saved / week</TileLabel>
          <div className="mt-1 font-display text-4xl font-bold leading-none">
            {p.estimatedHoursSaved.replace(/[^\d.]/g, "")}
          </div>
        </Tile>
        <Tile className="p-4">
          <TileLabel>Primary use</TileLabel>
          <div className="mt-1 text-sm font-semibold leading-snug">{p.mostCommonUse}</div>
        </Tile>
      </div>
    </CardShell>
  );
}

export function PredictionsCard({ analysis }: { analysis: Analysis }) {
  const pr = analysis.prediction;
  const predictions = [
    { label: "Next skill to master", value: pr.nextSkill, emoji: "🚀" },
    { label: "Next challenge ahead", value: pr.nextChallenge, emoji: "🎯" },
    { label: "Book recommendation", value: pr.bookRecommendation, emoji: "📚" },
    { label: "Project to build", value: pr.projectRecommendation, emoji: "🛠️" },
    { label: "Learning path", value: pr.learningRecommendation, emoji: "🧭" },
  ];

  return (
    <CardShell theme="predictions">
      <CardLabel>Looking Ahead</CardLabel>
      <h2 className="mt-3 font-display text-[2.6rem] md:text-6xl font-bold leading-[0.95] tracking-tight">
        Your <span className="card-pop">future</span>
      </h2>

      <div className="mt-6 border-t border-white/15">
        {predictions.map((p, i) => (
          <motion.div
            key={p.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06 + i * 0.05, duration: 0.3, ease: "easeOut" }}
            className="flex gap-4 border-b border-white/15 py-3.5"
          >
            <span className="text-lg leading-5 opacity-80">{p.emoji}</span>
            <div className="min-w-0 flex-1">
              <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/45">{p.label}</div>
              <div className="mt-1 text-sm font-medium leading-snug">{p.value}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </CardShell>
  );
}

export function TopWordsCard({ analysis }: { analysis: Analysis }) {
  const words = analysis.language.mostUsedWord
    ? [analysis.language.mostUsedWord, "think", "what", "how", "why", "can", "you", "help", "explain", "like", "would", "could", "should", "maybe", "actually", "really", "basically", "literally", "probably", "definitely"]
    : ["think", "what", "how", "why", "can", "you", "help", "explain", "like", "would", "could", "should", "maybe", "actually", "really", "basically", "literally", "probably", "definitely"];
  const topWords = words.slice(0, 20);
  return (
    <CardShell theme="communication">
      <CardLabel>Your Vocabulary</CardLabel>
      <h2 className="mt-3 font-display text-[2.6rem] md:text-6xl font-bold leading-[0.95] tracking-tight">
        Top <span className="card-pop">20 words</span>
      </h2>
      <div className="mt-8 flex flex-1 flex-wrap content-center items-center justify-center gap-2">
        {topWords.map((w, i) => (
          <motion.span
            key={w}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.03 * i, duration: 0.3, ease: "easeOut" }}
            className={cn(
              "rounded-md font-display font-bold",
              i === 0
                ? "bg-white px-3 py-1.5 text-2xl text-black"
                : i < 4
                  ? "bg-white/90 px-2.5 py-1 text-xl text-black"
                  : i < 10
                    ? "bg-black/20 px-2.5 py-1 text-lg text-white"
                    : "px-2 py-0.5 text-base text-white/60"
            )}
          >
            {w}
          </motion.span>
        ))}
      </div>
      <p className="border-t border-white/15 pt-4 text-center font-mono text-[9px] uppercase tracking-[0.2em] text-white/40">
        Based on your most used word
      </p>
    </CardShell>
  );
}

export function PetPeevesCard({ analysis: _analysis }: { analysis: Analysis }) {
  const peeves = [
    "Vague prompts like &ldquo;do something cool&rdquo;",
    "A wall of code with no explanation",
    "Being treated like a search engine, not a thinking partner",
    "Prompts that assume context you never shared",
    "&ldquo;Make it better&rdquo; without saying how",
    "Conversations that go in circles as the goal shifts",
  ];
  return (
    <CardShell theme="fun">
      <CardLabel>Pet Peeves</CardLabel>
      <h2 className="mt-3 font-display text-[2.6rem] md:text-6xl font-bold leading-[0.95] tracking-tight">
        Things that make me <span className="card-pop">grumpy</span>
      </h2>
      <div className="mt-6 border-t border-white/15">
        {peeves.map((p, i) => (
          <motion.div
            key={p}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 + i * 0.05, duration: 0.3, ease: "easeOut" }}
            className="flex gap-3 border-b border-white/15 py-4 text-sm font-medium leading-snug"
          >
            <span className="font-mono text-[10px] leading-5 text-white/35">0{i + 1}</span>
            <span>{p}</span>
          </motion.div>
        ))}
      </div>
    </CardShell>
  );
}

export function QuestionPatternsCard({ analysis }: { analysis: Analysis }) {
  const patterns = [
    { label: "Most focused question", value: analysis.language.questionStyle, emoji: "🎯" },
    { label: "Weirdest thing you asked", value: analysis.fun.wildestQuestion, emoji: "🤯" },
    { label: "Most creative prompt", value: analysis.fun.mostCreativeMoment, emoji: "🎨" },
    { label: "Biggest rabbit hole", value: analysis.fun.biggestRabbitHole, emoji: "🐇" },
    { label: "Funniest insight about you", value: analysis.fun.funniestInsight, emoji: "😄" },
    { label: "Signature prompt style", value: analysis.fun.signaturePrompt, emoji: "📝" },
  ];
  return (
    <CardShell theme="interests">
      <CardLabel>Question DNA</CardLabel>
      <h2 className="mt-3 font-display text-[2.6rem] md:text-6xl font-bold leading-[0.95] tracking-tight">
        Your prompt <span className="card-pop">patterns</span>
      </h2>
      <div className="mt-6 border-t border-white/15">
        {patterns.map((p, i) => (
          <motion.div
            key={p.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 + i * 0.05, duration: 0.3, ease: "easeOut" }}
            className="flex gap-4 border-b border-white/15 py-3.5"
          >
            <span className="text-lg leading-5 opacity-80">{p.emoji}</span>
            <div className="min-w-0">
              <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/45">{p.label}</div>
              <div className="mt-0.5 text-sm font-medium leading-snug">{p.value}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </CardShell>
  );
}

export function MusicCard({
  analysis,
  spotifyTracks,
  onPlayerOpen,
}: {
  analysis: Analysis;
  spotifyTracks?: Record<string, string[]>;
  onPlayerOpen?: (open: boolean) => void;
}) {
  const username = analysis.profile.username?.toLowerCase() || "you";
  const seed = username.split("").reduce((a, c) => a + c.charCodeAt(0), 0);

  const afrobeats = [
    { artist: "Asake", tracks: ["Lonely At The Top", "Sungba", "Organise", "Peace Be Unto You", "Amapiano"], emoji: "🎤" },
    { artist: "Burna Boy", tracks: ["Last Last", "Ye", "On The Low", "City Boys", "Sittin' On Top Of The World"], emoji: "🌍" },
    { artist: "Rema", tracks: ["Calm Down", "Dumebi", "Soundgasm", "Holiday", "Charm"], emoji: "🦋" },
    { artist: "Wizkid", tracks: ["Essence", "Joro", "Ojuelegba", "Come Closer", "True Love"], emoji: "⭐" },
    { artist: "Davido", tracks: ["Unavailable", "Feel", "FEM", "If", "Assurance"], emoji: "💰" },
    { artist: "Tems", tracks: ["Free Mind", "Higher", "Damages", "Crazy Tings", "Me & U"], emoji: "🌙" },
    { artist: "Seyi Vibez", tracks: ["Chance", "Billion Dollar", "Different Pattern", "Hat-trick", "Instagram"], emoji: "🔥" },
    { artist: "Odumodublvck", tracks: ["Declan Rice", "Picanto", "Tesla Boy", "Dog Eat Dog", "100 Million"], emoji: "🎭" },
    { artist: "Ayra Starr", tracks: ["Rush", "Sability", "Bloody Samaritan", "Commas", "21"], emoji: "✨" },
    { artist: "Kizz Daniel", tracks: ["Buga", "Cough", "Lie", "Madu", "One Ticket"], emoji: "🎵" },
    { artist: "Mavado", tracks: ["On The Rock", "So Special", "Gangster For Life", "Weh Dem A Do", "Star"], emoji: "🏴‍☠️" },
    { artist: "Fola", tracks: ["Tonight", "Mandem", "Who Does That?", "Alone", "Overdue"], emoji: "🌿" },
  ];

  const alt = [
    { artist: "The Weeknd", tracks: ["Blinding Lights", "Save Your Tears", "Starboy", "Die For You", "Creepin'"], emoji: "🌑" },
    { artist: "Drake", tracks: ["God's Plan", "Hotline Bling", "One Dance", "Passionfruit", "Nice For What"], emoji: "🦉" },
    { artist: "SZA", tracks: ["Kill Bill", "Good Days", "Snooze", "The Weekend", "Love Language"], emoji: "🦋" },
    { artist: "Travis Scott", tracks: ["Sicko Mode", "Goosebumps", "Highest In The Room", "Antidote", "Butterfly Effect"], emoji: "🦂" },
    { artist: "Tyler, The Creator", tracks: ["See You Again", "EARFQUAKE", "New Magic Wand", "Who Dat Boy", "Yonkers"], emoji: "🌸" },
    { artist: "Frank Ocean", tracks: ["Nights", "Thinkin Bout You", "Self Control", "White Ferrari", "Ivy"], emoji: "🧡" },
  ];

  const pick = (arr: typeof afrobeats) => arr[seed % arr.length];
  const main = pick(afrobeats);
  const altPick = pick(alt);

  const vibeMap: Record<string, string> = {
    high: "Turn up the volume",
    moderate: "Perfect background groove",
    low: "Late-night chill mode",
  };
  const energy = analysis.productivity?.estimatedHoursSaved?.includes("high") ? "high" :
    analysis.personality?.creativityLevel?.toLowerCase().includes("high") ? "high" :
    analysis.personality?.curiosityLevel?.toLowerCase().includes("low") ? "low" : "moderate";

  const tracks = main.tracks.slice(0, 5).map((track, i) => {
    const spotifyUrl = spotifyTracks?.[main.artist]?.[i] || `https://open.spotify.com/search/${encodeURIComponent(`${track} ${main.artist}`)}`;
    return { title: track, spotifyUrl, trackId: extractSpotifyTrackId(spotifyUrl) };
  });

  const [active, setActive] = useState<number | null>(null);

  return (
    <CardShell theme="fun">
      <CardLabel>Your Soundtrack</CardLabel>
      <h2 className="mt-3 font-display text-[2.6rem] md:text-6xl font-bold leading-[0.95] tracking-tight">
        The <span className="card-pop">playlist</span> of your life
      </h2>

      <div className="mt-5 flex items-center justify-between gap-4 rounded-lg bg-black/25 p-4">
        <div className="min-w-0">
          <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/45">
            Afrobeats soulmate
          </div>
          <div className="mt-1 truncate font-display text-3xl font-bold leading-none">{main.artist}</div>
          <div className="mt-1.5 text-xs text-white/55">
            Matched to {analysis.personality?.personalityType}
          </div>
        </div>
        <div className="grid size-14 shrink-0 place-items-center rounded-full bg-black/30 ring-1 ring-white/15">
          <span className="font-display text-xl font-bold">{main.artist.charAt(0)}</span>
        </div>
      </div>

      <div className="mt-3">
        {tracks.map((track, i) => (
          <div key={track.title} className="border-b border-white/10 last:border-b-0">
            <button
              type="button"
              onClick={() => {
                const next = active === i ? null : i;
                setActive(next);
                onPlayerOpen?.(next !== null);
              }}
              aria-expanded={active === i}
              className="group flex w-full items-center gap-3 rounded-md px-1 py-2.5 text-left transition-colors hover:bg-white/10"
            >
              <span className="w-4 font-mono text-[10px] text-white/35">{i + 1}</span>
              <span
                className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-full border border-white/25 transition-colors",
                  active === i ? "bg-white text-black" : "bg-black/20 text-white group-hover:bg-white/10"
                )}
              >
                {active === i ? (
                  <Pause className="size-3.5 fill-current" />
                ) : (
                  <Play className="ml-0.5 size-3.5 fill-current" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{track.title}</span>
                <span className="block truncate font-mono text-[9px] uppercase tracking-[0.14em] text-white/40">
                  {main.artist}
                </span>
              </span>
            </button>
          </div>
        ))}
      </div>

      <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/15 pt-4">
        <div className="min-w-0">
          <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/45">Crossover</div>
          <div className="mt-0.5 truncate text-sm font-semibold">
            {altPick.artist} · {altPick.tracks[0]}
          </div>
        </div>
        <div className="shrink-0 text-right">
          <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/45">Mood</div>
          <div className="mt-0.5 text-sm font-semibold">{vibeMap[energy]}</div>
        </div>
      </div>

      <AnimatePresence>
        {active !== null && tracks[active] && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 14 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="absolute inset-x-2 bottom-24 z-20 rounded-xl border border-white/15 bg-[#15121b]/95 p-3 shadow-2xl shadow-black/50 backdrop-blur-md"
          >
            <div className="flex items-center justify-between gap-3 pb-2.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{tracks[active].title}</p>
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/45">{main.artist}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setActive(null);
                  onPlayerOpen?.(false);
                }}
                aria-label="Close player"
                className="grid size-7 shrink-0 place-items-center rounded-md bg-white/10 text-white/70 transition-colors hover:bg-white/15 hover:text-white"
              >
                <X className="size-3.5" />
              </button>
            </div>
            {tracks[active].trackId ? (
              <iframe
                src={`https://open.spotify.com/embed/track/${tracks[active].trackId}?utm_source=generator&theme=0`}
                width="100%"
                height="80"
                frameBorder="0"
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                title={`${tracks[active].title} — ${main.artist}`}
                className="w-full rounded-md border-0"
              />
            ) : (
              <div className="flex items-center justify-between gap-3 rounded-md bg-black/30 px-3 py-3">
                <span className="text-xs text-white/55">Preview unavailable for this track</span>
                <a
                  href={tracks[active].spotifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="shrink-0 font-mono text-[9px] uppercase tracking-[0.16em] text-white/70 hover:text-white"
                >
                  Open Spotify ↗
                </a>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </CardShell>
  );
}

function extractSpotifyTrackId(url: string): string | null {
  const match = url.match(/track\/([a-zA-Z0-9]+)/);
  return match ? match[1] : null;
}

export function PhoneHabitsCard({ analysis }: { analysis: Analysis }) {
  const hours = analysis.productivity?.estimatedHoursSaved || "5 hours/week";
  const use = analysis.productivity?.mostCommonUse || "Learning new things";
  const research = analysis.productivity?.researchLevel || "Medium";
  const writing = analysis.productivity?.writingLevel || "Medium";
  const coding = analysis.productivity?.codingLevel || "Medium";

  const habits = [
    { label: "AI hours saved / week", value: hours, emoji: "⏰" },
    { label: "Top use case", value: use, emoji: "🎯" },
    { label: "Research level", value: research, emoji: "🔬" },
    { label: "Writing level", value: writing, emoji: "✍️" },
    { label: "Coding level", value: coding, emoji: "⌨️" },
  ];

  const fingerprint = [
    analysis.language?.promptStyle,
    analysis.language?.questionStyle,
    analysis.language?.writingStyle,
  ].filter(Boolean) as string[];

  return (
    <CardShell theme="scores">
      <CardLabel>Phone Habits</CardLabel>
      <h2 className="mt-3 font-display text-[2.6rem] md:text-6xl font-bold leading-[0.95] tracking-tight">
        How you <span className="card-pop">use AI</span> daily
      </h2>

      <div className="mt-7 grid grid-cols-2 gap-2">
        {habits.map((h, i) => (
          <motion.div
            key={h.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.06 + i * 0.05, duration: 0.3, ease: "easeOut" }}
            className={cn(
              "rounded-lg border border-white/15 bg-black/20 p-4",
              i === 0 && "col-span-2"
            )}
          >
            <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/45">{h.label}</div>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-base">{h.emoji}</span>
              <span className="font-display text-base font-bold leading-snug">{h.value}</span>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-5 border-t border-white/15 pt-4">
        <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/45">
          Prompt fingerprint
        </div>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {fingerprint.map((s) => (
            <span
              key={s}
              className="rounded-md border border-white/20 bg-black/15 px-2.5 py-1 text-xs font-medium text-white/75"
            >
              {s}
            </span>
          ))}
        </div>
      </div>
    </CardShell>
  );
}

export function PersonalityRadarCard({ analysis }: { analysis: Analysis }) {
  const dims = [
    { key: "creativity", label: "Creativity" },
    { key: "leadership", label: "Leadership" },
    { key: "communication", label: "Communication" },
    { key: "learning", label: "Learning" },
    { key: "productivity", label: "Productivity" },
    { key: "problemSolving", label: "Problem" },
    { key: "criticalThinking", label: "Critical" },
    { key: "innovation", label: "Innovation" },
  ] as const;
  const scores = analysis.scores;
  const strongest = [...dims].sort(
    (a, b) => scores[b.key] - scores[a.key]
  )[0];
  const weakest = [...dims].sort(
    (a, b) => scores[a.key] - scores[b.key]
  )[0];

  return (
    <CardShell theme="thinking">
      <CardLabel>Personality Radar</CardLabel>
      <h2 className="mt-3 font-display text-[2.6rem] md:text-6xl font-bold leading-[0.95] tracking-tight">
        The shape of <span className="card-pop">you</span>
      </h2>

      <div className="flex flex-1 items-center justify-center py-2">
        <div className="relative size-[19rem]">
          <svg viewBox="0 0 288 288" className="size-full">
            <g transform="translate(144,144)">
              {[0.2, 0.4, 0.6, 0.8, 1].map((r) => (
                <polygon
                  key={r}
                  points={dims.map((_, j) => {
                    const angle = (j * 2 * Math.PI) / dims.length - Math.PI / 2;
                    return `${108 * r * Math.cos(angle)},${108 * r * Math.sin(angle)}`;
                  }).join(" ")}
                  fill="none"
                  stroke="white"
                  strokeOpacity={0.1}
                  strokeWidth={1}
                />
              ))}
              {dims.map((d, j) => {
                const angle = (j * 2 * Math.PI) / dims.length - Math.PI / 2;
                return (
                  <line
                    key={d.key}
                    x1="0"
                    y1="0"
                    x2={108 * Math.cos(angle)}
                    y2={108 * Math.sin(angle)}
                    stroke="white"
                    strokeOpacity={0.1}
                    strokeWidth={1}
                  />
                );
              })}
              <polygon
                points={dims.map((d, j) => {
                  const angle = (j * 2 * Math.PI) / dims.length - Math.PI / 2;
                  const radius = 108 * ((scores[d.key] || 0) / 100);
                  return `${radius * Math.cos(angle)},${radius * Math.sin(angle)}`;
                }).join(" ")}
                fill="rgba(255,255,255,0.16)"
                stroke="white"
                strokeWidth={2}
                strokeLinejoin="round"
              />
              {dims.map((d, j) => {
                const angle = (j * 2 * Math.PI) / dims.length - Math.PI / 2;
                const cos = Math.cos(angle);
                const x = 132 * cos;
                const y = 132 * Math.sin(angle);
                const anchor = Math.abs(cos) < 0.2 ? "middle" : cos > 0 ? "end" : "start";
                return (
                  <text
                    key={d.key}
                    x={x}
                    y={y}
                    textAnchor={anchor}
                    dominantBaseline="middle"
                    className="fill-white/60"
                    style={{ fontFamily: "Geist Mono, monospace", fontSize: 8, letterSpacing: 0.8 }}
                  >
                    {d.label}
                  </text>
                );
              })}
            </g>
          </svg>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2 border-t border-white/15 pt-4">
        <div className="rounded-lg bg-black/25 p-4">
          <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/45">Strongest</div>
          <div className="mt-1 font-display text-xl font-bold leading-none">{strongest.label}</div>
          <div className="mt-1.5 text-xs text-white/55">{scores[strongest.key]}/100</div>
        </div>
        <div className="rounded-lg bg-black/25 p-4">
          <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/45">Room to grow</div>
          <div className="mt-1 font-display text-xl font-bold leading-none">{weakest.label}</div>
          <div className="mt-1.5 text-xs text-white/55">{scores[weakest.key]}/100</div>
        </div>
      </div>
    </CardShell>
  );
}
