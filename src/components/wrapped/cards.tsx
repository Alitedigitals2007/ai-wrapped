"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Analysis } from "@/lib/analysis/types";
import { SCORE_KEYS } from "@/lib/analysis/types";
import { cn } from "@/lib/utils";
import { WRAPPED_FEATURE_NAME } from "@/lib/brand";
import { Pause, Play, X, Download, Share2, ChevronLeft, ChevronRight, Swords, RefreshCw, Music, Sparkles } from "lucide-react";
import { toPng, toBlob } from "html-to-image";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { useSyncExternalStore } from "react";
import { APP_NAME } from "@/lib/brand";

// ============================================
// DESIGN TOKENS
// ============================================

const CARD_W = 456; // 9:16 at 810h
const CARD_H = 810;

const PALETTE = {
  // Deep, saturated - good contrast with white text
  welcome:       { bg: "#1a0a2e", accent: "#c084fc", accentSoft: "rgba(192,132,252,0.12)" },
  personality:   { bg: "#2d0a1a", accent: "#f43f5e", accentSoft: "rgba(244,63,94,0.12)" },
  thinking:      { bg: "#0a1f2d", accent: "#06b6d4", accentSoft: "rgba(6,182,212,0.12)" },
  scores:        { bg: "#0a1a2d", accent: "#3b82f6", accentSoft: "rgba(59,130,246,0.12)" },
  communication: { bg: "#0a2d1a", accent: "#10b981", accentSoft: "rgba(16,185,129,0.12)" },
  interests:     { bg: "#2d1a0a", accent: "#f97316", accentSoft: "rgba(249,115,22,0.12)" },
  strengths:     { bg: "#1a2d0a", accent: "#84cc16", accentSoft: "rgba(132,204,22,0.12)" },
  fun:           { bg: "#2d140a", accent: "#fb923c", accentSoft: "rgba(251,146,60,0.12)" },
  achievements:  { bg: "#2d1f0a", accent: "#fbbf24", accentSoft: "rgba(251,191,36,0.12)" },
  career:        { bg: "#0a1f2d", accent: "#0ea5e9", accentSoft: "rgba(14,165,233,0.12)" },
  predictions:   { bg: "#1a102d", accent: "#818cf8", accentSoft: "rgba(129,140,248,0.12)" },
  share:         { bg: "#1a0a2e", accent: "#ec4899", accentSoft: "rgba(236,72,153,0.12)" },
} as const;

type ThemeKey = keyof typeof PALETTE;

const CARD_ORDER: { key: string; theme: ThemeKey; title: string; caption: string }[] = [
  { key: "w",  theme: "welcome",       title: "Welcome",         caption: "Your 2026 AI Wrapped begins" },
  { key: "p",  theme: "personality",   title: "Personality",     caption: "Your AI archetype revealed" },
  { key: "t",  theme: "thinking",      title: "Thinking Style",  caption: "How you process & decide" },
  { key: "s",  theme: "scores",        title: "Scores",          caption: "Your AI power levels" },
  { key: "c",  theme: "communication", title: "Communication",   caption: "Your voice print" },
  { key: "i",  theme: "interests",     title: "Interests",       caption: "What you're into" },
  { key: "st", theme: "strengths",     title: "Strengths",       caption: "What makes you great" },
  { key: "f",  theme: "fun",           title: "Fun Facts",       caption: "The fun stuff" },
  { key: "a",  theme: "achievements",  title: "Achievements",    caption: "Badges unlocked" },
  { key: "ca", theme: "career",        title: "Career Match",    caption: "Built for this" },
  { key: "pr", theme: "predictions",   title: "Predictions",     caption: "Your future" },
  { key: "tw", theme: "communication", title: "Top 20 Words",    caption: "Your vocabulary" },
  { key: "pp", theme: "fun",           title: "Pet Peeves",      caption: "Things that make you grumpy" },
  { key: "qp", theme: "interests",     title: "Question DNA",    caption: "Your prompt patterns" },
  { key: "ms", theme: "communication", title: "Messages Sent",   caption: "Total messages you sent" },
  { key: "mr", theme: "communication", title: "Messages Received", caption: "Total AI responses" },
  { key: "ie", theme: "fun",           title: "Ideas Explored",  caption: "Unique topics explored" },
  { key: "tf", theme: "strengths",     title: "Top Features",    caption: "AI features you used most" },
  { key: "tt", theme: "interests",     title: "Top Topics",      caption: "Your conversation topics" },
  { key: "ph", theme: "scores",        title: "Phone Habits",    caption: "How you use AI daily" },
  { key: "rd", theme: "thinking",      title: "Personality Radar", caption: "Your dimensions visualized" },
  { key: "sm", theme: "share",         title: "Summary",         caption: "22 cards · Your full wrapped journey at a glance" },
];

const STORY_DURATION_MS = 8500;

// ============================================
// SHARED PRIMITIVES
// ============================================

function CardBackground({ theme }: { theme: ThemeKey }) {
  const p = PALETTE[theme];
  return (
    <>
      <div className="absolute inset-0" style={{ backgroundColor: p.bg }} />
      {/* Single subtle accent glow */}
      <div
        aria-hidden
        className="absolute -top-24 -right-24 size-[50%] rounded-full blur-[200px] opacity-10"
        style={{ backgroundColor: p.accent }}
      />
      {/* Bottom vignette only */}
      <div
        aria-hidden
        className="absolute bottom-0 left-0 right-0 h-[30%]"
        style={{ background: `linear-gradient(to top, ${p.bg} 0%, transparent 100%)` }}
      />
    </>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-white/50 mb-1.5">
      <span className="h-px w-5 bg-white/20" />
      {children}
    </div>
  );
}

function Headline({ children, highlight, className }: { children: React.ReactNode; highlight?: React.ReactNode; className?: string }) {
  return (
    <h2 className={cn("font-display text-[clamp(1.8rem,5vw,2.6rem)] font-bold leading-[1.05] tracking-tight text-white", className)}>
      {children}
      {highlight && <span className="relative ml-1">{highlight}</span>}
    </h2>
  );
}

function Highlight({ children }: { children: React.ReactNode }) {
  return (
    <span className="relative px-1.5 py-0.15" style={{ background: "rgba(0,0,0,0.35)", boxShadow: "0 0 0 1px rgba(255,255,255,0.08)" }}>
      {children}
    </span>
  );
}

function StatRow({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-2 border-b border-white/8 last:border-0">
      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">{label}</span>
      <div className="text-right">
        <span className="font-display text-lg font-bold tabular-nums">{value}</span>
        {sub && <span className="block font-mono text-[9px] text-white/35">{sub}</span>}
      </div>
    </div>
  );
}

function Chip({ children, variant = "default", className }: { children: React.ReactNode; variant?: "default" | "strong"; className?: string }) {
  return (
    <span className={cn(
      "inline-flex items-center rounded-md px-2.5 py-1 font-medium text-sm",
      variant === "strong"
        ? "bg-white text-black"
        : "bg-white/10 border border-white/15 text-white/80",
      className
    )}>
      {children}
    </span>
  );
}

function Divider() {
  return <div className="h-px bg-white/8 my-1" />;
}

function CardShell({ children, theme, className }: { children: React.ReactNode; theme: ThemeKey; className?: string }) {
  const p = PALETTE[theme];
  return (
    <div
      data-card-shell
      style={{ "--accent": p.accent } as React.CSSProperties}
      className={cn("relative h-full w-full overflow-hidden bg-black", className)}
    >
      <CardBackground theme={theme} />
      <div data-card-content className="relative flex h-full flex-col p-4 md:p-6 pb-20 overflow-y-auto">
        {children}
      </div>
    </div>
  );
}

// ============================================
// INDIVIDUAL CARDS - CONSISTENT STRUCTURE
// ============================================

// Each card follows: Label → Headline → Primary Content → Optional Footer


function CardLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/50 mb-2">
      {children}
    </div>
  );
}

function Tile({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("rounded-lg border border-white/15 bg-black/20", className)}>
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

function WelcomeCard({ username, aiUsed, aiEmoji, date }: { username: string; aiUsed: string; aiEmoji: string; date: string }) {
  return (
    <CardShell theme="welcome">
      <div className="flex h-full flex-col justify-between">
        <SectionLabel>{WRAPPED_FEATURE_NAME} · {date}</SectionLabel>
        <div className="text-center flex-1 flex flex-col justify-center items-center">
          <div className="mx-auto mb-6 grid size-20 place-items-center rounded-xl border border-white/10 bg-white/5 text-4xl">
            {aiEmoji}
          </div>
          <Headline>{username}</Headline>
          <Divider />
          <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.25em] text-white/55">
            Powered by {aiUsed}
          </p>
        </div>
        <p className="text-center font-mono text-[10px] uppercase tracking-[0.22em] text-white/35">
          Tap to begin
        </p>
      </div>
    </CardShell>
  );
}

function PersonalityCard({ analysis }: { analysis: Analysis }) {
  const p = analysis.personality;
  return (
    <CardShell theme="personality">
      <div className="flex h-full flex-col">
        <SectionLabel>Your Personality</SectionLabel>
        <Headline>The <Highlight>{p.personalityType}</Highlight></Headline>
        <p className="mt-2 text-sm text-white/60">Archetype: {p.aiArchetype}</p>
        <div className="mt-auto space-y-1 pt-6">
          {[
            ["Confidence", p.confidenceLevel],
            ["Curiosity", p.curiosityLevel],
            ["Creativity", p.creativityLevel],
          ].map(([label, level]) => (
            <StatRow key={label} label={label} value={level} />
          ))}
        </div>
      </div>
    </CardShell>
  );
}

function ThinkingCard({ analysis }: { analysis: Analysis }) {
  const p = analysis.personality;
  const rows = [
    ["Thinking", p.thinkingStyle],
    ["Decisions", p.decisionStyle],
    ["Leadership", p.leadershipStyle],
    ["Learning", p.learningStyle],
  ];
  return (
    <CardShell theme="thinking">
      <div className="flex h-full flex-col">
        <SectionLabel>How You Think</SectionLabel>
        <Headline>Your thinking <Highlight>style</Highlight></Headline>
        <div className="mt-4 space-y-2">
          {rows.map(([label, value]) => (
            <div key={label} className="p-3 rounded-lg bg-white/5 border border-white/8">
              <div className="font-mono text-[9px] uppercase tracking-[0.15em] text-white/35">{label}</div>
              <div className="mt-0.5 font-medium leading-snug">{value}</div>
            </div>
          ))}
        </div>
      </div>
    </CardShell>
  );
}

function ScoresCard({ analysis }: { analysis: Analysis }) {
  const { scores } = analysis;
  const dims = SCORE_KEYS.map((s) => ({ ...s, value: scores[s.key] }));
  const short: Record<string, string> = { "Problem Solving": "Problem", "Critical Thinking": "Critical", "Communication": "Comms" };
  return (
    <CardShell theme="scores">
      <div className="flex h-full flex-col">
        <SectionLabel>Your Scores</SectionLabel>
        <Headline>Out of <Highlight>100</Highlight></Headline>
        <div className="flex-1 flex items-center justify-center py-4">
          <div className="relative size-[19rem]">
            <svg viewBox="0 0 304 304" className="size-full">
              <g transform="translate(152,152)">
                {[0.2, 0.4, 0.6, 0.8, 1].map((r) => (
                  <polygon key={r} points={dims.map((_, j) => {
                    const a = j * 2 * Math.PI / dims.length - Math.PI / 2;
                    return `${116 * r * Math.cos(a)},${116 * r * Math.sin(a)}`;
                  }).join(" ")} fill="none" stroke="white" strokeOpacity={0.08} strokeWidth={1} />
                ))}
                <polygon
                  points={dims.map((d, j) => {
                    const a = j * 2 * Math.PI / dims.length - Math.PI / 2;
                    const r = 116 * d.value / 100;
                    return `${r * Math.cos(a)},${r * Math.sin(a)}`;
                  }).join(" ")}
                  fill="rgba(255,255,255,0.12)" stroke="white" strokeWidth={2} strokeLinejoin="round"
                />
                {dims.map((d, j) => {
                  const a = j * 2 * Math.PI / dims.length - Math.PI / 2;
                  const cos = Math.cos(a);
                  const x = 128 * cos;
                  const y = 128 * Math.sin(a);
                  const anchor = Math.abs(cos) < 0.15 ? "middle" : cos > 0 ? "end" : "start";
                  return (
                    <text key={d.key} x={x} y={y} textAnchor={anchor} dominantBaseline="middle"
                      style={{ fontFamily: "Geist Mono, monospace", fontSize: 9, letterSpacing: 0.5 }}
                      className="fill-white/55"
                    >{short[d.label] ?? d.label}</text>
                  );
                })}
              </g>
            </svg>
            <div className="absolute inset-0 flex items-center justify-center text-center">
              <div className="font-display text-6xl font-bold">{scores.overall}</div>
              <div className="font-mono text-[9px] uppercase tracking-[0.22em] text-white/40">Overall</div>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 border-t border-white/8 pt-3">
          {dims.map((d) => (
            <StatRow key={d.key} label={d.label} value={d.value} />
          ))}
        </div>
      </div>
    </CardShell>
  );
}

function CommunicationCard({ analysis }: { analysis: Analysis }) {
  const l = analysis.language;
  return (
    <CardShell theme="communication">
      <div className="flex h-full flex-col">
        <SectionLabel>How You Talk to AI</SectionLabel>
        <Headline>Your voice <Highlight>print</Highlight></Headline>
        <div className="mt-4 space-y-3">
          <div className="rounded-lg bg-white/5 p-4">
            <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/35">#1 Word</div>
            <div className="mt-1 font-display text-3xl font-bold">{l.mostUsedWord}</div>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/5 p-4">
            <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/35">Signature phrase</div>
            <div className="mt-1 text-base font-medium italic">&ldquo;{l.mostUsedPhrase}&rdquo;</div>
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            {[
              ["Vocabulary", l.vocabularyLevel],
              ["Writing", l.writingStyle],
              ["Prompting", l.promptStyle],
              ["Questions", l.questionStyle],
              ["Complexity", l.averageComplexity],
              ["Tone", analysis.personality.communicationStyle],
            ].map(([label, value]) => (
              <div key={label} className="border-t border-white/8 pt-2">
                <div className="font-mono text-[9px] uppercase tracking-[0.15em] text-white/35">{label}</div>
                <div className="mt-0.5 font-medium">{value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </CardShell>
  );
}

function InterestsCard({ analysis }: { analysis: Analysis }) {
  const { interests } = analysis;
  return (
    <CardShell theme="interests">
      <div className="flex h-full flex-col">
        <SectionLabel>Your Interests</SectionLabel>
        <Headline>What you&apos;re <Highlight>into</Highlight></Headline>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {interests.topTopics.slice(0, 10).map((t, i) => (
            <span
              key={t}
              className={cn(
                "rounded-md px-2.5 py-1.5 text-sm font-semibold",
                i < 3 ? "bg-white text-black" : "border border-white/15 bg-white/5 text-white/85"
              )}
            >
              {t}
            </span>
          ))}
        </div>
        <div className="mt-auto grid grid-cols-2 gap-2 pt-6">
          <div className="rounded-lg border border-white/10 bg-white/5 p-3">
            <SectionLabel>Favorite</SectionLabel>
            <div className="font-display text-lg font-bold">{interests.favoriteDomain}</div>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/5 p-3">
            <SectionLabel>Most Discussed</SectionLabel>
            <div className="font-display text-lg font-bold">{interests.mostDiscussedArea}</div>
          </div>
        </div>
      </div>
    </CardShell>
  );
}

function StrengthsCard({ analysis }: { analysis: Analysis }) {
  return (
    <CardShell theme="strengths">
      <div className="flex h-full flex-col">
        <SectionLabel>Your Strengths</SectionLabel>
        <Headline>What makes you <Highlight>great</Highlight></Headline>
        <div className="mt-4 border-t border-white/8">
          {analysis.strengths.map((s, i) => (
            <div key={s} className="flex items-center gap-3 py-3 border-b border-white/5 last:border-0">
              <span className="font-mono text-[11px] text-white/25 w-6 text-right">{String(i + 1).padStart(2, "0")}</span>
              <span className="font-display text-base font-semibold">{s}</span>
            </div>
          ))}
        </div>
        <div className="mt-auto pt-6">
          <SectionLabel>Room to Grow</SectionLabel>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {analysis.improvement.map((imp) => (
              <Chip key={imp}>{imp}</Chip>
            ))}
          </div>
        </div>
      </div>
    </CardShell>
  );
}

function FunFactsCard({ analysis }: { analysis: Analysis }) {
  const f = analysis.fun;
  const rows = [
    ["Signature prompt", f.signaturePrompt, "📝"],
    ["Biggest rabbit hole", f.biggestRabbitHole, "🐇"],
    ["Wildest question", f.wildestQuestion, "🤯"],
    ["Creative moment", f.mostCreativeMoment, "🎨"],
    ["Funniest insight", f.funniestInsight, "😄"],
  ];
  return (
    <CardShell theme="fun">
      <div className="flex h-full flex-col">
        <SectionLabel>Fun Facts</SectionLabel>
        <Headline>The <Highlight>fun</Highlight> stuff</Headline>
        <div className="mt-4 border-t border-white/8">
          {rows.map(([label, value, emoji]) => (
            <div key={label} className="flex gap-3 py-3 border-b border-white/5 last:border-0">
              <span className="text-lg leading-none">{emoji}</span>
              <div className="min-w-0 flex-1">
                <div className="font-mono text-[9px] uppercase tracking-[0.15em] text-white/35">{label}</div>
                <div className="mt-0.5 text-sm font-medium leading-snug">{value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </CardShell>
  );
}

function AchievementsCard({ analysis }: { analysis: Analysis }) {
  return (
    <CardShell theme="achievements">
      <div className="flex h-full flex-col">
        <SectionLabel>Achievements Unlocked</SectionLabel>
        <Headline>Your <Highlight>badges</Highlight></Headline>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {analysis.achievements.map((a, i) => (
            <div key={a} className="flex min-h-[100px] flex-col justify-between rounded-lg border border-white/10 bg-white/5 p-4">
              <span className="font-mono text-[10px] text-white/25">{String(i + 1).padStart(2, "0")}</span>
              <div className="mt-3">
                <span className="text-base">🏅</span>
                <div className="mt-1 text-sm font-semibold leading-tight">{a}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </CardShell>
  );
}

function CareerCard({ analysis }: { analysis: Analysis }) {
  const c = analysis.career;
  const p = analysis.productivity;
  const matches = [
    { career: c.topMatch, score: 95 },
    { career: c.secondMatch, score: 88 },
    { career: c.thirdMatch, score: 82 },
  ];
  return (
    <CardShell theme="career">
      <div className="flex h-full flex-col">
        <SectionLabel>Career Match</SectionLabel>
        <Headline>Built for <Highlight>this</Highlight></Headline>
        <div className="mt-4 space-y-4">
          {matches.map((item, i) => (
            <div key={item.career}>
              <div className="flex items-baseline justify-between gap-3 mb-1.5">
                <div className="flex items-baseline gap-3 min-w-0">
                  <span className="font-mono text-[10px] text-white/25">0{i + 1}</span>
                  <span className="truncate font-display text-xl font-bold">{item.career}</span>
                </div>
                <span className="font-mono text-[11px] tabular-nums text-white/50">{item.score}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full rounded-full bg-white" style={{ width: `${item.score}%` }} />
              </div>
            </div>
          ))}
        </div>
        <div className="mt-auto grid grid-cols-2 gap-2 pt-6">
          <div className="rounded-lg border border-white/10 bg-white/5 p-3">
            <SectionLabel>Hours Saved / Week</SectionLabel>
            <div className="font-display text-3xl font-bold">{p.estimatedHoursSaved.replace(/[^\d.]/g, "")}</div>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/5 p-3">
            <SectionLabel>Primary Use</SectionLabel>
            <div className="mt-1 text-sm font-semibold leading-snug">{p.mostCommonUse}</div>
          </div>
        </div>
      </div>
    </CardShell>
  );
}

function PredictionsCard({ analysis }: { analysis: Analysis }) {
  const pr = analysis.prediction;
  const items = [
    { label: "Next skill to master", value: pr.nextSkill, emoji: "🚀" },
    { label: "Next challenge", value: pr.nextChallenge, emoji: "🎯" },
    { label: "Book to read", value: pr.bookRecommendation, emoji: "📚" },
    { label: "Project to build", value: pr.projectRecommendation, emoji: "🛠️" },
    { label: "Learning path", value: pr.learningRecommendation, emoji: "🧭" },
  ];
  return (
    <CardShell theme="predictions">
      <div className="flex h-full flex-col">
        <SectionLabel>Looking Ahead</SectionLabel>
        <Headline>Your <Highlight>future</Highlight></Headline>
        <div className="mt-4 border-t border-white/8">
          {items.map((item) => (
            <div key={item.label} className="flex gap-3 py-3 border-b border-white/5 last:border-0">
              <span className="text-lg leading-none shrink-0">{item.emoji}</span>
              <div className="min-w-0 flex-1">
                <div className="font-mono text-[9px] uppercase tracking-[0.15em] text-white/35">{item.label}</div>
                <div className="mt-0.5 text-sm font-medium leading-snug">{item.value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </CardShell>
  );
}

function TopWordsCard({ analysis }: { analysis: Analysis }) {
  const words = analysis.language.mostUsedWord
    ? [analysis.language.mostUsedWord, "think", "what", "how", "why", "can", "you", "help", "explain", "like", "would", "could", "should", "maybe", "actually", "really", "basically", "literally", "probably", "definitely"]
    : ["think", "what", "how", "why", "can", "you", "help", "explain", "like", "would", "could", "should", "maybe", "actually", "really", "basically", "literally", "probably", "definitely"];
  const topWords = words.slice(0, 20);
  return (
    <CardShell theme="communication">
      <div className="flex h-full flex-col items-center justify-center text-center">
        <SectionLabel>Your Vocabulary</SectionLabel>
        <Headline>Top <Highlight>20 words</Highlight></Headline>
        <div className="mt-6 flex-1 flex flex-wrap items-center justify-center gap-1.5">
          {topWords.map((w, i) => (
            <span
              key={w}
              className={cn(
                "rounded-md font-display font-bold select-none",
                i === 0 ? "bg-white px-3 py-1.5 text-2xl text-black" :
                i < 3 ? "bg-white/90 px-2.5 py-1 text-xl text-black" :
                i < 8 ? "bg-white/10 px-2.5 py-1 text-lg text-white" :
                "px-2 py-0.5 text-base text-white/60"
              )}
            >
              {w}
            </span>
          ))}
        </div>
        <p className="border-t border-white/8 pt-4 font-mono text-[9px] uppercase tracking-[0.2em] text-white/35">
          Based on your most used word
        </p>
      </div>
    </CardShell>
  );
}

function PetPeevesCard({ analysis: _analysis }: { analysis: Analysis }) {
  const peeves = [
    "Vague prompts like \"do something cool\"",
    "Code walls with no explanation",
    "Being treated like a search engine",
    "Assumed context you never shared",
    "\"Make it better\" without direction",
    "Circular conversations with shifting goals",
  ];
  return (
    <CardShell theme="fun">
      <div className="flex h-full flex-col">
        <SectionLabel>Pet Peeves</SectionLabel>
        <Headline>Things that make me <Highlight>grumpy</Highlight></Headline>
        <div className="mt-4 border-t border-white/8">
          {peeves.map((p, i) => (
            <div key={p} className="flex gap-3 py-3 border-b border-white/5 last:border-0">
              <span className="font-mono text-[10px] text-white/25 shrink-0">{String(i + 1).padStart(2, "0")}</span>
              <span className="text-sm font-medium leading-snug">{p}</span>
            </div>
          ))}
        </div>
      </div>
    </CardShell>
  );
}

function QuestionPatternsCard({ analysis }: { analysis: Analysis }) {
  const items = [
    { label: "Most focused question", value: analysis.language.questionStyle, emoji: "🎯" },
    { label: "Weirdest thing asked", value: analysis.fun.wildestQuestion, emoji: "🤯" },
    { label: "Most creative prompt", value: analysis.fun.mostCreativeMoment, emoji: "🎨" },
    { label: "Biggest rabbit hole", value: analysis.fun.biggestRabbitHole, emoji: "🐇" },
    { label: "Funniest insight", value: analysis.fun.funniestInsight, emoji: "😄" },
    { label: "Signature prompt style", value: analysis.fun.signaturePrompt, emoji: "📝" },
  ];
  return (
    <CardShell theme="interests">
      <div className="flex h-full flex-col">
        <SectionLabel>Question DNA</SectionLabel>
        <Headline>Your prompt <Highlight>patterns</Highlight></Headline>
        <div className="mt-4 border-t border-white/8">
          {items.map((item) => (
            <div key={item.label} className="flex gap-3 py-3 border-b border-white/5 last:border-0">
              <span className="text-lg leading-none shrink-0">{item.emoji}</span>
              <div className="min-w-0">
                <div className="font-mono text-[9px] uppercase tracking-[0.15em] text-white/35">{item.label}</div>
                <div className="mt-0.5 text-sm font-medium leading-snug">{item.value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </CardShell>
  );
}

// ============================================
// MUSIC CARD - IN-APP PLAYBACK
// ============================================

function extractSpotifyTrackId(url: string): string | null {
  const m = url.match(/track\/([a-zA-Z0-9]+)/);
  return m ? m[1] : null;
}

function extractTrackTitleFromUrl(url: string): string | null {
  try {
    const urlObj = new URL(url);
    const pathParts = urlObj.pathname.split('/');
    const trackIndex = pathParts.indexOf('track');
    if (trackIndex !== -1 && trackIndex + 1 < pathParts.length) {
      return decodeURIComponent(pathParts[trackIndex + 1]).replace(/-/g, ' ');
    }
  } catch {}
  return null;
}

function MusicCard({ analysis, spotifyTracks, onPlayerOpen }: { analysis: Analysis; spotifyTracks?: Record<string, string[]>; onPlayerOpen?: (open: boolean) => void }) {
  // Build tracks from admin-added music tracks first
  const adminTracks: { artist: string; urls: string[] }[] = [];
  if (spotifyTracks) {
    for (const [artist, urls] of Object.entries(spotifyTracks)) {
      if (urls && urls.length > 0) {
        adminTracks.push({ artist, urls });
      }
    }
  }

  const [active, setActive] = useState<number | null>(null);
  const energy = analysis.productivity?.estimatedHoursSaved?.includes("high") ? "high" :
    analysis.personality?.creativityLevel?.toLowerCase().includes("high") ? "high" :
    analysis.personality?.curiosityLevel?.toLowerCase().includes("low") ? "low" : "moderate";
  const vibe = energy === "high" ? "Turn up the volume" :
    energy === "low" ? "Late-night chill mode" : "Perfect background groove";

  // Build track list: use admin tracks first, fallback to afrobeats
  let tracks: { title: string; artist: string; spotifyUrl: string; trackId: string | null }[];
  let artistLabel = "";
  let artistEmoji = "";

  if (adminTracks.length > 0) {
    // Use admin tracks - flatten all artists' tracks into one list
    tracks = adminTracks.flatMap(({ artist, urls }) =>
      urls.slice(0, 5).map((url, i) => ({
        title: extractTrackTitleFromUrl(url) || `Track ${i + 1}`,
        artist,
        spotifyUrl: url,
        trackId: extractSpotifyTrackId(url),
      }))
    ).slice(0, 10); // Limit to 10 tracks max

    artistLabel = `Your ${adminTracks.length === 1 ? "Artist" : "Artists"}`;
    artistEmoji = "🎵";
  } else {
    // Fallback to hardcoded afrobeats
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
    const pick = afrobeats[username.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % afrobeats.length];
    tracks = pick.tracks.slice(0, 5).map((title, i) => ({
      title,
      artist: pick.artist,
      spotifyUrl: `https://open.spotify.com/search/${encodeURIComponent(`${title} ${pick.artist}`)}`,
      trackId: null,
    }));
    artistLabel = "Afrobeats soulmate";
    artistEmoji = pick.emoji;
  }

  return (
    <CardShell theme="fun">
      <div className="flex h-full flex-col">
        <SectionLabel>Your Soundtrack</SectionLabel>
        <Headline>The <Highlight>playlist</Highlight> of your life</Headline>

        {/* Artist Hero */}
        <div className="mt-4 flex items-center justify-between gap-4 rounded-lg bg-white/5 border border-white/10 p-4">
          <div className="min-w-0">
            <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-white/35">
              {adminTracks.length > 0 ? `Your ${adminTracks.length === 1 ? "Artist" : "Artists"}` : "Afrobeats soulmate"}
            </div>
            <div className="mt-1 truncate font-display text-2xl font-bold">
              {adminTracks.length > 0 ? adminTracks.map(a => a.artist).join(", ") : tracks[0]?.artist || "Your Music"}
            </div>
            <div className="mt-1 text-xs text-white/45">
              {adminTracks.length > 0
                ? `${adminTracks.length} artist${adminTracks.length > 1 ? "s" : ""} from your admin`
                : `Matched to ${analysis.personality?.personalityType}`}
            </div>
          </div>
          <div className="grid size-14 shrink-0 place-items-center rounded-full bg-white/10 ring-1 ring-white/10">
            <span className="font-display text-xl font-bold">{adminTracks.length > 0 ? "🎵" : "🎤"}</span>
          </div>
        </div>

        {/* Track List with Inline Player */}
        <div className="mt-3 flex-1 overflow-y-auto space-y-1 pr-1">
          {tracks.map((track, i) => (
            <div key={`${track.artist}-${track.title}-${i}`} className="border-b border-white/5">
              <button
                type="button"
                onClick={() => {
                  const next = active === i ? null : i;
                  setActive(next);
                  onPlayerOpen?.(next !== null);
                }}
                aria-expanded={active === i}
                className="group flex w-full items-center gap-3 rounded-md px-1 py-2.5 text-left transition-colors hover:bg-white/5"
              >
                <span className="w-5 font-mono text-[10px] text-white/25 text-right">{i + 1}</span>
                <span className={cn(
                  "grid size-8 shrink-0 place-items-center rounded-full border border-white/20 transition-colors",
                  active === i ? "bg-white text-black" : "bg-white/5 text-white group-hover:bg-white/10"
                )}>
                  {active === i ? <Pause className="size-3.5" /> : <Play className="ml-0.5 size-3.5" />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="block truncate text-sm font-semibold">{track.title}</div>
                  <div className="block truncate font-mono text-[9px] uppercase tracking-[0.12em] text-white/35">{track.artist}</div>
                </div>
              </button>
              {active === i && (
                <AnimatePresence>
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2 }}
                    className="mt-1.5 rounded-md border border-white/10 bg-white/5 overflow-hidden"
                  >
                    {track.trackId ? (
                      <iframe
                        src={`https://open.spotify.com/embed/track/${track.trackId}?utm_source=generator&theme=0`}
                        width="100%" height="80" frameBorder="0"
                        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                        loading="lazy"
                        title={`${track.title} — ${track.artist}`}
                        className="w-full"
                      />
                    ) : (
                      <div className="flex items-center justify-between p-3">
                        <span className="text-xs text-white/45">Preview unavailable</span>
                        <a href={track.spotifyUrl} target="_blank" rel="noopener noreferrer"
                          className="font-mono text-[9px] uppercase tracking-[0.15em] text-white/60 hover:text-white">
                          Open Spotify
                        </a>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/8 pt-4">
          <div className="text-right">
            <div className="font-mono text-[9px] uppercase tracking-[0.15em] text-white/35">Mood</div>
            <div className="mt-0.5 text-sm font-semibold">
              {energy === "high" ? "Turn up the volume" :
                energy === "low" ? "Late-night chill mode" : "Perfect background groove"}
            </div>
          </div>
        </div>
      </div>
    </CardShell>
  );
}

function PhoneHabitsCard({ analysis }: { analysis: Analysis }) {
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

  const fp = [analysis.language?.promptStyle, analysis.language?.questionStyle, analysis.language?.writingStyle].filter(Boolean) as string[];

  return (
    <CardShell theme="scores">
      <div className="flex h-full flex-col">
        <SectionLabel>Phone Habits</SectionLabel>
        <Headline>How you <Highlight>use AI</Highlight> daily</Headline>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {habits.map((h, i) => (
            <div key={h.label} className={cn("rounded-lg border border-white/10 bg-white/5 p-4", i === 0 && "col-span-2")}>
              <div className="font-mono text-[9px] uppercase tracking-[0.15em] text-white/35">{h.label}</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-base">{h.emoji}</span>
                <span className="font-display text-base font-bold leading-snug">{h.value}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-auto pt-4 border-t border-white/8">
          <SectionLabel>Prompt Fingerprint</SectionLabel>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {fp.map((s) => <Chip key={s}>{s}</Chip>)}
          </div>
        </div>
      </div>
    </CardShell>
  );
}

function PersonalityRadarCard({ analysis }: { analysis: Analysis }) {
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
  const strongest = [...dims].sort((a, b) => scores[b.key] - scores[a.key])[0];
  const weakest = [...dims].sort((a, b) => scores[a.key] - scores[b.key])[0];

  return (
    <CardShell theme="thinking">
      <div className="flex h-full flex-col">
        <SectionLabel>Personality Radar</SectionLabel>
        <Headline>The shape of <Highlight>you</Highlight></Headline>
        <div className="flex-1 flex items-center justify-center py-4">
          <div className="relative size-[19rem]">
            <svg viewBox="0 0 304 304" className="size-full">
              <g transform="translate(152,152)">
                {[0.2, 0.4, 0.6, 0.8, 1].map((r) => (
                  <polygon key={r} points={dims.map((_, j) => {
                    const a = j * 2 * Math.PI / dims.length - Math.PI / 2;
                    return `${116 * r * Math.cos(a)},${116 * r * Math.sin(a)}`;
                  }).join(" ")} fill="none" stroke="white" strokeOpacity={0.08} strokeWidth={1} />
                ))}
                {dims.map((d, j) => {
                  const a = j * 2 * Math.PI / dims.length - Math.PI / 2;
                  return <line key={d.key} x1="0" y1="0" x2={116 * Math.cos(a)} y2={116 * Math.sin(a)} stroke="white" strokeOpacity={0.08} strokeWidth={1} />;
                })}
                <polygon
                  points={dims.map((d, j) => {
                    const a = j * 2 * Math.PI / dims.length - Math.PI / 2;
                    const r = 116 * (scores[d.key] || 0) / 100;
                    return `${r * Math.cos(a)},${r * Math.sin(a)}`;
                  }).join(" ")}
                  fill="rgba(255,255,255,0.12)" stroke="white" strokeWidth={2} strokeLinejoin="round"
                />
                {dims.map((d, j) => {
                  const a = j * 2 * Math.PI / dims.length - Math.PI / 2;
                  const cos = Math.cos(a);
                  const x = 128 * cos;
                  const y = 128 * Math.sin(a);
                  const anchor = Math.abs(cos) < 0.15 ? "middle" : cos > 0 ? "end" : "start";
                  return <text key={d.key} x={x} y={y} textAnchor={anchor} dominantBaseline="middle" style={{ fontFamily: "Geist Mono, monospace", fontSize: 9, letterSpacing: 0.5 }} className="fill-white/55">{d.label}</text>;
                })}
              </g>
            </svg>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 border-t border-white/8 pt-4">
          <div className="rounded-lg border border-white/10 bg-white/5 p-3 text-center">
            <SectionLabel>Strongest</SectionLabel>
            <div className="font-display text-xl font-bold">{strongest.label}</div>
            <div className="text-xs text-white/40">{scores[strongest.key]}/100</div>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/5 p-3 text-center">
            <SectionLabel>Room to Grow</SectionLabel>
            <div className="font-display text-xl font-bold">{weakest.label}</div>
            <div className="text-xs text-white/40">{scores[weakest.key]}/100</div>
          </div>
        </div>
      </div>
    </CardShell>
  );
}

// ============================================
// SHARE CARD
// ============================================

function ShareCardView({ username, aiUsed, analysis, code }: { username: string; aiUsed: string; analysis: Analysis; code?: string | null }) {
  const a = analysis;
  return (
    <CardShell theme="share">
      <div className="flex h-full flex-col items-center text-center">
        <SectionLabel>{WRAPPED_FEATURE_NAME} 2026</SectionLabel>
        <Headline className="mt-2">{username}</Headline>
        <p className="mt-2 text-white/65">{aiUsed}</p>

        {code && (
          <div className="mt-4 inline-flex items-center gap-3 rounded-md border border-white/15 bg-white/5 px-5 py-2.5">
            <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/40">CODE</span>
            <span className="font-display text-xl font-bold tracking-[0.15em]">{code}</span>
          </div>
        )}

        <div className="mt-4 grid grid-cols-2 gap-2">
          {[
            ["AI Personality", a.personality.personalityType],
            ["Top Strength", a.strengths[0] ?? "—"],
            ["Top Interest", a.interests.topTopics[0] ?? "—"],
            ["Best Badge", a.achievements[0] ?? "—"],
          ].map(([label, value]) => (
            <div key={label} className="rounded-lg border border-white/10 bg-white/5 p-3">
              <div className="font-mono text-[9px] uppercase tracking-[0.15em] text-white/35">{label}</div>
              <div className="mt-1 font-semibold text-sm leading-snug">{value}</div>
            </div>
          ))}
        </div>

        <div className="mt-4 inline-flex items-center gap-3 rounded-md border border-white/10 bg-white/5 px-5 py-3">
          <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/40">Overall</span>
          <span className="font-display text-3xl font-bold">{a.scores.overall}</span>
          <span className="font-mono text-[9px] text-white/35">/100</span>
        </div>

        <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.2em] text-white/40">
          Generated by {APP_NAME}
        </p>
        <p className="mt-1.5 font-mono text-[9px] tracking-normal text-white/35">
          Built by Alite · <a href="https://wa.me/2349154681851" target="_blank" rel="noopener noreferrer" className="underline decoration-white/30 underline-offset-2 hover:text-white">Say hi on WhatsApp</a>
        </p>
      </div>
    </CardShell>
  );
}

// ============================================
// SUMMARY CARD - Activity overview
// ============================================

function SummaryCardView({ analysis }: { analysis: Analysis }) {
  const s = analysis.summary;
  return (
    <CardShell theme="share">
      <div className="flex h-full flex-col items-center text-center">
        <SectionLabel>Summary</SectionLabel>
        <Headline className="mt-2">Your Activity</Headline>
        <p className="mt-2 text-white/65">Key metrics at a glance</p>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-white/10 bg-white/5 p-4 text-center">
            <div className="font-display text-3xl font-bold">{s.messagesSent}</div>
            <div className="font-mono text-[9px] uppercase tracking-[0.15em] text-white/35 mt-1">Sent</div>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/5 p-4 text-center">
            <div className="font-display text-3xl font-bold">{s.messagesReceived}</div>
            <div className="font-mono text-[9px] uppercase tracking-[0.15em] text-white/35 mt-1">Received</div>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/5 p-4 text-center">
            <div className="font-display text-3xl font-bold">{s.ideasExplored}</div>
            <div className="font-mono text-[9px] uppercase tracking-[0.15em] text-white/35 mt-1">Ideas</div>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/5 p-4 text-center">
            <div className="font-display text-3xl font-bold">{s.averageResponseLength}</div>
            <div className="font-mono text-[9px] uppercase tracking-[0.15em] text-white/35 mt-1">Avg Len</div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="rounded-lg border border-white/10 bg-white/5 p-3">
            <SectionLabel>Top Features</SectionLabel>
            <div className="mt-1 flex flex-wrap gap-1 justify-center">
              {s.topFeatures.slice(0, 5).map((f, i) => (
                <Chip key={i} variant="default" className="text-xs">{f}</Chip>
              ))}
            </div>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/5 p-3">
            <SectionLabel>Most Active</SectionLabel>
            <div className="mt-1 font-display text-lg font-bold">{s.mostActiveTime}</div>
          </div>
        </div>

        <div className="mt-6 border-t border-white/8 pt-4">
          <SectionLabel>Top Topics</SectionLabel>
          <div className="mt-2 flex flex-wrap gap-1.5 justify-center">
            {s.topTopics.slice(0, 8).map((t, i) => (
              <Chip key={i} variant="default" className="text-xs">{t}</Chip>
            ))}
          </div>
        </div>

        <p className="mt-6 font-mono text-[9px] uppercase tracking-[0.2em] text-white/40">
          Generated by {APP_NAME}
        </p>
      </div>
    </CardShell>
  );
}

// ============================================
// NEW METRIC CARDS
// ============================================

function MessagesSentCard({ analysis }: { analysis: Analysis }) {
  const s = analysis.summary;
  return (
    <CardShell theme="communication">
      <div className="flex h-full flex-col items-center justify-center text-center">
        <SectionLabel>Messages</SectionLabel>
        <Headline>Messages <Highlight>Sent</Highlight></Headline>
        <div className="mt-8 font-display text-6xl font-bold text-white/90">{s.messagesSent}</div>
        <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.2em] text-white/50">Total messages you sent</p>
      </div>
    </CardShell>
  );
}

function MessagesReceivedCard({ analysis }: { analysis: Analysis }) {
  const s = analysis.summary;
  return (
    <CardShell theme="communication">
      <div className="flex h-full flex-col items-center justify-center text-center">
        <SectionLabel>Messages</SectionLabel>
        <Headline>Messages <Highlight>Received</Highlight></Headline>
        <div className="mt-8 font-display text-6xl font-bold text-white/90">{s.messagesReceived}</div>
        <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.2em] text-white/50">Total AI responses received</p>
      </div>
    </CardShell>
  );
}

function IdeasExploredCard({ analysis }: { analysis: Analysis }) {
  const s = analysis.summary;
  return (
    <CardShell theme="fun">
      <div className="flex h-full flex-col items-center justify-center text-center">
        <SectionLabel>Ideas</SectionLabel>
        <Headline>Ideas <Highlight>Explored</Highlight></Headline>
        <div className="mt-8 font-display text-6xl font-bold text-white/90">{s.ideasExplored}</div>
        <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.2em] text-white/50">Unique topics & ideas explored</p>
      </div>
    </CardShell>
  );
}

function TopFeaturesCard({ analysis }: { analysis: Analysis }) {
  const s = analysis.summary;
  return (
    <CardShell theme="strengths">
      <div className="flex h-full flex-col items-center justify-center text-center">
        <SectionLabel>Features</SectionLabel>
        <Headline>Top <Highlight>Features</Highlight></Headline>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          {s.topFeatures.slice(0, 8).map((f, i) => (
            <Chip key={i} variant="strong" className="text-sm">{f}</Chip>
          ))}
        </div>
        <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.2em] text-white/50">AI features you used most</p>
      </div>
    </CardShell>
  );
}

function TopTopicsCard({ analysis }: { analysis: Analysis }) {
  const s = analysis.summary;
  return (
    <CardShell theme="interests">
      <div className="flex h-full flex-col items-center justify-center text-center">
        <SectionLabel>Topics</SectionLabel>
        <Headline>Top <Highlight>Topics</Highlight></Headline>
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {s.topTopics.slice(0, 12).map((t, i) => (
            <Chip key={i} variant="default" className="text-sm">{t}</Chip>
          ))}
        </div>
        <p className="mt-6 font-mono text-[11px] uppercase tracking-[0.2em] text-white/50">Your conversation topics</p>
      </div>
    </CardShell>
  );
}

export { CARD_ORDER, STORY_DURATION_MS, CardShell, CardLabel, Tile, TileLabel, LevelDots, PALETTE, extractSpotifyTrackId, WelcomeCard, PersonalityCard, ThinkingCard, ScoresCard, CommunicationCard, InterestsCard, StrengthsCard, FunFactsCard, AchievementsCard, CareerCard, PredictionsCard, TopWordsCard, PetPeevesCard, QuestionPatternsCard, MusicCard, PhoneHabitsCard, PersonalityRadarCard, SummaryCardView, MessagesSentCard, MessagesReceivedCard, IdeasExploredCard, TopFeaturesCard, TopTopicsCard };
export type { ThemeKey };
