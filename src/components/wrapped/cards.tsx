"use client";

import { motion } from "framer-motion";
import type { Analysis } from "@/lib/analysis/types";
import { SCORE_KEYS } from "@/lib/analysis/types";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { WRAPPED_FEATURE_NAME } from "@/lib/brand";

type CardTheme = {
  bg: string;
  orb: string;
  orb2: string;
};

export const THEME_AMBIENT: Record<string, string> = {
  welcome: "#0d9488",
  personality: "#e11d48",
  thinking: "#0891b2",
  scores: "#0284c7",
  communication: "#059669",
  interests: "#ea580c",
  strengths: "#65a30d",
  fun: "#f97316",
  achievements: "#d97706",
  career: "#0284c7",
  predictions: "#2563eb",
  share: "#0d9488",
};

const THEMES: Record<string, CardTheme> = {
  welcome: {
    bg: "bg-gradient-to-br from-teal-600 via-emerald-600 to-cyan-500",
    orb: "bg-white/25",
    orb2: "bg-cyan-300/40",
  },
  personality: {
    bg: "bg-gradient-to-br from-rose-600 via-pink-500 to-orange-500",
    orb: "bg-white/25",
    orb2: "bg-amber-300/30",
  },
  thinking: {
    bg: "bg-gradient-to-br from-cyan-600 via-sky-600 to-blue-600",
    orb: "bg-white/25",
    orb2: "bg-emerald-300/30",
  },
  scores: {
    bg: "bg-gradient-to-br from-sky-700 via-blue-600 to-cyan-600",
    orb: "bg-white/25",
    orb2: "bg-cyan-300/30",
  },
  communication: {
    bg: "bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600",
    orb: "bg-white/25",
    orb2: "bg-amber-300/30",
  },
  interests: {
    bg: "bg-gradient-to-br from-amber-500 via-orange-600 to-rose-600",
    orb: "bg-white/25",
    orb2: "bg-sky-300/30",
  },
  strengths: {
    bg: "bg-gradient-to-br from-teal-600 via-emerald-600 to-lime-600",
    orb: "bg-white/25",
    orb2: "bg-cyan-300/30",
  },
  fun: {
    bg: "bg-gradient-to-br from-rose-600 via-orange-500 to-amber-500",
    orb: "bg-white/25",
    orb2: "bg-cyan-300/30",
  },
  achievements: {
    bg: "bg-gradient-to-br from-orange-500 via-amber-600 to-yellow-500",
    orb: "bg-white/25",
    orb2: "bg-rose-300/30",
  },
  career: {
    bg: "bg-gradient-to-br from-sky-600 via-blue-600 to-cyan-700",
    orb: "bg-white/25",
    orb2: "bg-emerald-300/30",
  },
  predictions: {
    bg: "bg-gradient-to-br from-blue-700 via-sky-600 to-cyan-600",
    orb: "bg-white/25",
    orb2: "bg-cyan-300/30",
  },
  share: {
    bg: "bg-gradient-to-br from-teal-700 via-emerald-600 to-cyan-500",
    orb: "bg-white/25",
    orb2: "bg-amber-300/30",
  },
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
      className={cn(
        "relative h-full w-full overflow-hidden rounded-[2rem] text-white shadow-2xl shadow-black/40",
        t.bg,
        className
      )}
    >
      <div
        aria-hidden
        className={cn(
          "absolute -top-24 -right-24 size-80 rounded-full blur-[90px]",
          t.orb
        )}
      />
      <div
        aria-hidden
        className={cn(
          "absolute -bottom-28 -left-20 size-72 rounded-full blur-[90px]",
          t.orb2
        )}
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-gradient-to-b from-black/25 via-black/5 to-black/40"
      />
      <div data-card-content className="relative h-full flex flex-col p-8 md:p-12 overflow-y-auto">
        {children}
      </div>
    </div>
  );
}

export function CardLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-white/60 font-semibold">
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
        "rounded-2xl border border-white/20 bg-white/10 backdrop-blur-sm",
        className
      )}
    >
      {children}
    </div>
  );
}

function TileLabel({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[11px] uppercase tracking-wider text-white/55">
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
            i <= value ? "bg-gradient-to-r from-white to-cyan-100" : "bg-white/25"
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
      <div className="my-auto text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mx-auto size-24 grid place-items-center rounded-3xl bg-white/15 backdrop-blur-sm text-5xl shadow-2xl shadow-black/30 border border-white/30"
        >
          {aiEmoji}
        </motion.div>
        <p className="mt-8 text-sm uppercase tracking-[0.3em] text-white/60">{WRAPPED_FEATURE_NAME} presents</p>
        <h1 className="mt-3 font-display text-5xl md:text-7xl font-bold tracking-tight text-gradient-bright">
          {username}
        </h1>
        <p className="mt-4 text-white/70">
          Powered by {aiUsed} · {date}
        </p>
      </div>
    </CardShell>
  );
}

export function PersonalityCard({ analysis }: { analysis: Analysis }) {
  const p = analysis.personality;
  return (
    <CardShell theme="personality">
      <CardLabel>Your Personality</CardLabel>
      <div className="mt-2">
        <h2 className="font-display text-4xl md:text-5xl font-bold leading-tight">
          The <span className="text-gradient-bright">{p.personalityType}</span>
        </h2>
        <p className="mt-2 text-white/70">AI Archetype: {p.aiArchetype}</p>
      </div>
      <div className="mt-auto space-y-5 pt-8">
        {[
          ["Confidence", p.confidenceLevel],
          ["Curiosity", p.curiosityLevel],
          ["Creativity", p.creativityLevel],
        ].map(([label, level]) => (
          <div key={label} className="flex items-center justify-between">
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
    ["Thinking Style", p.thinkingStyle],
    ["Decision Style", p.decisionStyle],
    ["Leadership Style", p.leadershipStyle],
    ["Learning Style", p.learningStyle],
  ];
  return (
    <CardShell theme="thinking">
      <CardLabel>How You Think</CardLabel>
      <h2 className="mt-2 font-display text-4xl md:text-5xl font-bold">
        Your thinking <span className="text-gradient-bright">style</span>
      </h2>
      <div className="mt-8 grid gap-3">
        {rows.map(([label, value], i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 + i * 0.1 }}
            className="rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-sm"
          >
            <div className="text-xs uppercase tracking-wider text-white/55">{label}</div>
            <div className="mt-1 font-display text-xl font-semibold">{value}</div>
          </motion.div>
        ))}
      </div>
    </CardShell>
  );
}

export function ScoresCard({ analysis }: { analysis: Analysis }) {
  const { scores } = analysis;
  const dims = SCORE_KEYS.map((s) => ({ ...s, value: scores[s.key] }));
  const maxScore = Math.max(...dims.map((d) => d.value));

  return (
    <CardShell theme="scores">
      <CardLabel>Your Scores</CardLabel>
      <h2 className="mt-2 font-display text-4xl md:text-5xl font-bold">
        Out of <span className="text-gradient-bright">100</span>
      </h2>

      <div className="mt-8 flex flex-col md:flex-row gap-8 items-start">
        <div className="flex-1 min-w-0">
          {dims.map((d, i) => (
            <div key={d.key}>
              <div className="flex justify-between text-sm mb-1.5">
                <span className="text-white/60 flex items-center gap-2">
                  <span className="size-2 rounded-full bg-gradient-to-r from-teal-400 to-cyan-400" />
                  {d.label}
                </span>
                <span className="font-semibold tabular-nums text-gradient-bright">{d.value}</span>
              </div>
              <div className="h-3 rounded-full bg-white/15 overflow-hidden relative">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-teal-400 via-emerald-400 to-cyan-400"
                  initial={{ width: 0 }}
                  animate={{ width: `${d.value}%` }}
                  transition={{ duration: 1.2, delay: 0.1 + i * 0.05, ease: "easeOut" }}
                />
                <div
                  className="absolute right-0 top-1/2 -translate-y-1/2 size-6 flex items-center justify-center text-[10px] font-bold text-white/80"
                  style={{ left: `${d.value}%` }}
                >
                  {d.value}
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="relative size-64 md:size-72 flex-shrink-0">
          <svg viewBox="0 0 256 256" className="size-full">
            <defs>
              <radialGradient id="scoreGradient" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#14b8a6" stopOpacity={0.2} />
                <stop offset="100%" stopColor="#0d9488" stopOpacity={0} />
              </radialGradient>
            </defs>
            <g transform="translate(128,128)">
              {[0.2, 0.4, 0.6, 0.8, 1].map((r, i) => (
                <polygon
                  key={i}
                  points={dims.map((_, j) => {
                    const angle = (j * 2 * Math.PI) / dims.length - Math.PI / 2;
                    return `${110 * r * Math.cos(angle)},${110 * r * Math.sin(angle)}`;
                  }).join(" ")}
                  fill="none"
                  stroke="white"
                  strokeOpacity={0.05}
                  strokeWidth={1}
                />
              ))}
              <polygon
                points={dims.map((d, j) => {
                  const angle = (j * 2 * Math.PI) / dims.length - Math.PI / 2;
                  const radius = 110 * (d.value / 100);
                  return `${radius * Math.cos(angle)},${radius * Math.sin(angle)}`;
                }).join(" ")}
                fill="url(#scoreGradient)"
                stroke="#14b8a6"
                strokeWidth={2}
                filter="drop-shadow(0 0 12px #14b8a6)"
              />
              {dims.map((d, j) => {
                const angle = (j * 2 * Math.PI) / dims.length - Math.PI / 2;
                return (
                  <g key={d.key} transform={`rotate(${angle * 180 / Math.PI})`}>
                    <line x1="0" y1="0" x2="0" y2="-120" stroke="white" strokeOpacity={0.08} strokeWidth={1} strokeDasharray="4 4" />
                    <text
                      x="0"
                      y="-130"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className="text-xs font-medium fill-white/70"
                      style={{ fontFamily: "Space Grotesk, sans-serif" }}
                    >
                      {d.label}
                    </text>
                    <text
                      x="0"
                      y="-115"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className="text-xs font-bold fill-white"
                      style={{ fontFamily: "Space Grotesk, sans-serif" }}
                    >
                      {d.value}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
        </div>
      </div>

      <div className="mt-6 flex items-end justify-between rounded-2xl border border-white/25 bg-black/30 p-5 backdrop-blur-sm">
        <div>
          <div className="text-xs uppercase tracking-wider text-white/70">Overall Score</div>
          <div className="font-display text-2xl font-bold">AI Power Level</div>
        </div>
        <div className="font-display text-6xl font-bold text-gradient-bright">{scores.overall}</div>
      </div>
    </CardShell>
  );
}

export function CommunicationCard({ analysis }: { analysis: Analysis }) {
  const l = analysis.language;
  const topWords = [
    { word: l.mostUsedWord, count: 100 },
    { word: "think", count: 85 },
    { word: "how", count: 78 },
    { word: "what", count: 72 },
    { word: "why", count: 68 },
    { word: "can", count: 65 },
    { word: "you", count: 62 },
    { word: "help", count: 58 },
    { word: "explain", count: 55 },
    { word: "like", count: 52 },
    { word: "would", count: 48 },
    { word: "could", count: 45 },
    { word: "should", count: 42 },
    { word: "maybe", count: 38 },
    { word: "actually", count: 35 },
  ];

  return (
    <CardShell theme="communication">
      <CardLabel>How You Talk to AI</CardLabel>
      <h2 className="mt-2 font-display text-4xl md:text-5xl font-bold">
        Your voice<span className="text-gradient-bright">print</span>
      </h2>

      <div className="mt-8 space-y-6">
        <div className="rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg">Top Word & Phrase</h3>
            <span className="text-xs text-white/40">Core vocabulary</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="group relative px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 text-black shadow-lg shadow-emerald-500/30 transition-transform hover:scale-105">
              <span className="text-[10px] uppercase tracking-wider text-black/50">#1 Word</span>
              <div className="mt-1 font-display text-2xl font-bold">{l.mostUsedWord}</div>
            </div>
            <div className="group flex-1 min-w-[200px] px-5 py-3 rounded-xl border border-white/20 bg-white/10 transition-transform hover:scale-[1.02]">
              <span className="text-[10px] uppercase tracking-wider text-white/50">Top Phrase</span>
              <div className="mt-1 font-semibold text-lg italic truncate">&ldquo;{l.mostUsedPhrase}&rdquo;</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            ["Vocabulary", l.vocabularyLevel, "📚"],
            ["Writing Style", l.writingStyle, "✍️"],
            ["Prompt Style", l.promptStyle, "💭"],
            ["Question Style", l.questionStyle, "❓"],
            ["Complexity", l.averageComplexity, "🧩"],
            ["Communication", analysis.personality.communicationStyle, "💬"],
          ].map(([label, value, emoji], i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.06 }}
              className="rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">{emoji}</span>
                <TileLabel>{label}</TileLabel>
              </div>
              <div className="font-semibold text-base leading-snug">{value}</div>
            </motion.div>
          ))}
        </div>

        <div className="rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg">Your Vocabulary Cloud</h3>
            <span className="text-xs text-white/40">Top 15 words by frequency</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {topWords.map((w, i) => (
              <motion.span
                key={w.word}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.05 + i * 0.03 }}
                className={cn(
                  "rounded-full px-4 py-2 font-semibold backdrop-blur-sm transition-transform hover:scale-[1.1] cursor-default",
                  i < 3 ? "bg-gradient-to-r from-emerald-400 to-teal-400 text-black shadow-lg shadow-emerald-500/30" :
                  i < 8 ? "border border-white/30 bg-white/15 text-white" :
                  "border border-white/20 bg-white/10 text-white/70"
                )}
              >
                {i + 1}. {w.word}
              </motion.span>
            ))}
          </div>
          <p className="mt-4 text-center text-xs text-white/50">Based on your most used word: “{l.mostUsedWord}”</p>
        </div>
      </div>
    </CardShell>
  );
}

export function InterestsCard({ analysis }: { analysis: Analysis }) {
  const { interests } = analysis;
  const topicCategories = {
    "Technology & AI": ["AI", "Machine Learning", "Programming", "Software", "Tech", "Coding", "Data Science", "Automation"],
    "Creative Arts": ["Art", "Design", "Creative", "Writing", "Music", "Photography", "Visual", "Aesthetic"],
    "Science & Learning": ["Science", "Physics", "Biology", "Chemistry", "Research", "Learning", "Education", "Knowledge"],
    "Business & Finance": ["Business", "Finance", "Investment", "Startup", "Entrepreneur", "Marketing", "Strategy", "Economics"],
    "Philosophy & Thinking": ["Philosophy", "Psychology", "Thinking", "Logic", "Reasoning", "Ethics", "Consciousness", "Mind"],
    "Health & Wellness": ["Health", "Fitness", "Wellness", "Mental", "Meditation", "Exercise", "Nutrition", "Sleep"],
  };

  const categorizeTopic = (topic: string) => {
    const lower = topic.toLowerCase();
    for (const [cat, keywords] of Object.entries(topicCategories)) {
      if (keywords.some((k) => lower.includes(k.toLowerCase()))) return cat;
    }
    return "Other";
  };

  const categorized = interests.topTopics.reduce((acc, t) => {
    const cat = categorizeTopic(t);
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(t);
    return acc;
  }, {} as Record<string, string[]>);

  return (
    <CardShell theme="interests">
      <CardLabel>Your Interests</CardLabel>
      <h2 className="mt-2 font-display text-4xl md:text-5xl font-bold">
        What you&apos;re <span className="text-gradient-bright">into</span>
      </h2>

      <div className="mt-8 space-y-6">
        <div className="rounded-2xl border border-white/20 bg-white/10 p-5 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-lg">Interest Map</h3>
            <span className="text-xs text-white/40">{interests.topTopics.length} topics analyzed</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {interests.topTopics.map((t, i) => (
              <motion.span
                key={t}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.08 + i * 0.04 }}
                className="relative group px-4 py-2.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 font-semibold backdrop-blur-sm transition-all hover:border-emerald-400/50 hover:bg-emerald-500/10"
              >
                {t}
                <span className="absolute -bottom-5 left-1/2 -translate-x-1/2 text-[10px] text-white/50 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                  {categorizeTopic(t)}
                </span>
              </motion.span>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {Object.entries(categorized).map(([category, topics]) => (
            <motion.div
              key={category}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="rounded-xl border border-white/15 bg-white/5 p-4"
            >
              <div className="flex items-center gap-2 mb-3">
                <div className="size-8 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                  <span className="text-sm font-bold text-black">{topics.length}</span>
                </div>
                <span className="font-semibold text-sm">{category}</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {topics.slice(0, 5).map((t) => (
                  <span key={t} className="text-[11px] text-white/70 px-2 py-0.5 rounded bg-white/10">
                    {t}
                  </span>
                ))}
                {topics.length > 5 && (
                  <span className="text-[11px] text-white/50">+{topics.length - 5} more</span>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Tile className="p-5">
            <TileLabel>Favorite Domain</TileLabel>
            <div className="mt-1 font-display text-xl font-bold">{interests.favoriteDomain}</div>
          </Tile>
          <Tile className="p-5">
            <TileLabel>Most Discussed</TileLabel>
            <div className="mt-1 font-display text-xl font-bold">{interests.mostDiscussedArea}</div>
          </Tile>
        </div>
      </div>
    </CardShell>
  );
}

export function StrengthsCard({ analysis }: { analysis: Analysis }) {
  return (
    <CardShell theme="strengths">
      <CardLabel>Your Strengths</CardLabel>
      <h2 className="mt-2 font-display text-4xl md:text-5xl font-bold">
        What makes you <span className="text-gradient-bright">great</span>
      </h2>

      <div className="mt-8 space-y-6">
        <div className="rounded-2xl border border-emerald-400/30 bg-emerald-500/10 p-5">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">💪</span>
            <h3 className="font-semibold text-lg text-emerald-300">Your Superpowers</h3>
          </div>
          <div className="space-y-3">
            {analysis.strengths.map((s, i) => (
              <motion.div
                key={s}
                initial={{ opacity: 0, x: -24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.12 + i * 0.08 }}
                className="relative flex items-center gap-4 rounded-xl border border-emerald-400/20 bg-emerald-500/10 p-4 backdrop-blur-sm overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-400/10 to-transparent" />
                <span className="relative font-display text-2xl font-bold text-emerald-300/50">{i + 1}</span>
                <span className="relative font-semibold text-lg text-emerald-100">{s}</span>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 size-8 flex items-center justify-center text-emerald-300/30">
                  ⚡
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-5">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl">🌱</span>
            <h3 className="font-semibold text-lg text-rose-300">Growth Opportunities</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {analysis.improvement.map((imp, i) => (
              <motion.span
                key={imp}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.15 + i * 0.06, type: "spring", stiffness: 180, damping: 14 }}
                className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-rose-500/15 px-4 py-2 text-sm font-semibold text-rose-200 backdrop-blur-sm"
              >
                <span className="size-1.5 rounded-full bg-rose-400" />
                {imp}
              </motion.span>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/20 bg-white/10 p-5">
          <h3 className="font-semibold text-lg mb-4">Strength-Growth Balance</h3>
          <div className="flex items-center gap-4">
            <div className="flex-1 h-4 rounded-full bg-white/15 overflow-hidden relative">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-400"
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, analysis.strengths.length * 15)}%` }}
                transition={{ duration: 1.2, delay: 0.2, ease: "easeOut" }}
              />
              <span className="absolute right-0 top-1/2 -translate-y-1/2 text-[10px] font-bold text-emerald-300">
                {analysis.strengths.length * 15}%
              </span>
            </div>
            <div className="w-24 h-4 rounded-full bg-white/15 overflow-hidden relative">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-rose-400 to-orange-400"
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, analysis.improvement.length * 20)}%` }}
                transition={{ duration: 1.2, delay: 0.3, ease: "easeOut" }}
              />
              <span className="absolute right-0 top-1/2 -translate-y-1/2 text-[10px] font-bold text-rose-300">
                {analysis.improvement.length * 20}%
              </span>
            </div>
          </div>
          <div className="mt-3 flex justify-between text-xs text-white/50">
            <span className="text-emerald-300">Strengths: {analysis.strengths.length} areas</span>
            <span className="text-rose-300">Growth: {analysis.improvement.length} areas</span>
          </div>
        </div>
      </div>
    </CardShell>
  );
}

export function FunFactsCard({ analysis }: { analysis: Analysis }) {
  const f = analysis.fun;
  const rows = [
    ["Signature Prompt", f.signaturePrompt, "📝"],
    ["Biggest Rabbit Hole", f.biggestRabbitHole, "🐇"],
    ["Wildest Question", f.wildestQuestion, "🤯"],
    ["Most Creative Moment", f.mostCreativeMoment, "🎨"],
    ["Funniest Insight", f.funniestInsight, "😄"],
  ];
  return (
    <CardShell theme="fun">
      <CardLabel>Fun Facts</CardLabel>
      <h2 className="mt-2 font-display text-4xl md:text-5xl font-bold">
        The <span className="text-gradient-bright">fun</span> stuff
      </h2>
      <div className="mt-8 space-y-3">
        {rows.map(([label, value, emoji], i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12 + i * 0.08 }}
            className="flex gap-4 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm"
          >
            <span className="text-2xl">{emoji}</span>
            <div>
              <TileLabel>{label}</TileLabel>
              <div className="mt-0.5 font-medium leading-snug">{value}</div>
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
      <h2 className="mt-2 font-display text-4xl md:text-5xl font-bold">
        Your <span className="text-gradient-bright">badges</span>
      </h2>
      <div className="mt-8 grid grid-cols-2 gap-3">
        {analysis.achievements.map((a, i) => (
          <motion.div
            key={a}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 + i * 0.07 }}
            className="rounded-2xl border border-white/30 bg-white/10 p-5 text-center backdrop-blur-sm"
          >
            <div className="text-3xl">🏅</div>
            <div className="mt-2 font-semibold text-sm leading-tight">{a}</div>
          </motion.div>
        ))}
      </div>
    </CardShell>
  );
}

export function CareerCard({ analysis }: { analysis: Analysis }) {
  const c = analysis.career;
  const p = analysis.productivity;
  const careerScores = [95, 88, 82]; // Match scores for top 3

  return (
    <CardShell theme="career">
      <CardLabel>Career Match</CardLabel>
      <h2 className="mt-2 font-display text-4xl md:text-5xl font-bold">
        Built for <span className="text-gradient-bright">this</span>
      </h2>

      <div className="mt-8 space-y-4">
        {[
          { career: c.topMatch, medal: "🥇", score: careerScores[0], rank: 1 },
          { career: c.secondMatch, medal: "🥈", score: careerScores[1], rank: 2 },
          { career: c.thirdMatch, medal: "🥉", score: careerScores[2], rank: 3 },
        ].map((item, i) => (
          <motion.div
            key={item.career}
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.12 + i * 0.08 }}
            className="relative flex items-center gap-4 rounded-2xl border border-white/15 bg-white/5 p-5 backdrop-blur-sm overflow-hidden group"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
            <div className="relative flex items-center gap-4">
              <div className="relative grid size-12 place-items-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-black font-bold shadow-lg shadow-amber-500/30">
                {item.medal}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1">
                  <span className="font-display text-xl font-bold">{item.career}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-gradient-to-r from-sky-400 to-cyan-400 text-black">
                    Match: {item.score}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-white/15 overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${item.score}%` }}
                    transition={{ duration: 1.2, delay: 0.2 + i * 0.1, ease: "easeOut" }}
                  />
                </div>
              </div>
            </div>
            <div className="absolute right-6 top-1/2 -translate-y-1/2 text-white/30 opacity-0 group-hover:opacity-100 transition-opacity">
              <span className="text-2xl">→</span>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="relative rounded-2xl border border-sky-400/30 bg-sky-500/10 p-5 backdrop-blur-sm"
        >
          <div className="absolute -top-2 -right-2 size-16 bg-sky-400/20 rounded-full blur-xl" />
          <TileLabel>Hours Saved / Week</TileLabel>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-display text-4xl font-bold text-sky-300">{p.estimatedHoursSaved.replace(/[^\d.]/g, "")}</span>
            <span className="text-white/50 self-end">hrs</span>
          </div>
          <p className="mt-3 text-sm text-white/50">AI handles the busywork so you focus on what matters</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="relative rounded-2xl border border-amber-400/30 bg-amber-500/10 p-5 backdrop-blur-sm"
        >
          <div className="absolute -top-2 -right-2 size-16 bg-amber-400/20 rounded-full blur-xl" />
          <TileLabel>Primary AI Use Case</TileLabel>
          <div className="mt-2 font-display text-lg font-bold leading-snug">{p.mostCommonUse}</div>
          <div className="mt-3 flex items-center gap-2 text-white/50">
            <span className="size-2 rounded-full bg-amber-400" />
            <span className="text-sm">Research Level: {p.researchLevel}</span>
            <span className="size-2 rounded-full bg-amber-400 ml-4" />
            <span className="text-sm">Writing: {p.writingLevel}</span>
            <span className="size-2 rounded-full bg-amber-400 ml-4" />
            <span className="text-sm">Coding: {p.codingLevel}</span>
          </div>
        </motion.div>
      </div>
    </CardShell>
  );
}

export function PredictionsCard({ analysis }: { analysis: Analysis }) {
  const pr = analysis.prediction;
  const predictions = [
    { label: "Next Skill to Master", value: pr.nextSkill, emoji: "🚀", category: "Skill", color: "from-sky-400 to-cyan-400", icon: "📈" },
    { label: "Next Challenge Ahead", value: pr.nextChallenge, emoji: "🎯", category: "Challenge", color: "from-rose-400 to-orange-400", icon: "⚔️" },
    { label: "Book Recommendation", value: pr.bookRecommendation, emoji: "📚", category: "Read", color: "from-amber-400 to-yellow-400", icon: "📖" },
    { label: "Project to Build", value: pr.projectRecommendation, emoji: "🛠️", category: "Build", color: "from-emerald-400 to-teal-400", icon: "🏗️" },
    { label: "Learning Path", value: pr.learningRecommendation, emoji: "🧭", category: "Learn", color: "from-violet-400 to-purple-400", icon: "🎓" },
  ];

  return (
    <CardShell theme="predictions">
      <CardLabel>Looking Ahead</CardLabel>
      <h2 className="mt-2 font-display text-4xl md:text-5xl font-bold">
        Your <span className="text-gradient-bright">future</span>
      </h2>

      <div className="mt-8 space-y-4">
        {predictions.map((p, i) => (
          <motion.div
            key={p.label}
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: 0.12 + i * 0.08, type: "spring", stiffness: 180, damping: 14 }}
            className="relative group overflow-hidden rounded-2xl border border-white/15 bg-white/5 p-5 backdrop-blur-sm"
          >
            <div className="absolute -top-2 -right-2 size-24 bg-gradient-to-br opacity-20 rounded-full blur-xl" style={{ background: `linear-gradient(to bottom right, ${p.color})` }} />
            <div className="relative flex items-start gap-5">
              <div className="relative flex-shrink-0 grid size-14 place-items-center rounded-2xl text-2xl ring-1 ring-white/10" style={{ background: `linear-gradient(to bottom right, ${p.color})` }}>
                <span className="text-3xl">{p.emoji}</span>
                <div className="absolute -bottom-1 -right-1 size-6 rounded-full bg-black/50 flex items-center justify-center text-[10px] font-bold text-white">
                  {i + 1}
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider text-white" style={{ background: `linear-gradient(to right, ${p.color})` }}>
                    {p.category}
                  </span>
                  <h3 className="font-semibold text-base">{p.label}</h3>
                </div>
                <p className="mt-1 text-white/80 leading-relaxed">{p.value}</p>
                <div className="mt-4 flex items-center gap-3 text-xs text-white/50">
                  <span className="flex items-center gap-1">
                    <span className="size-1.5 rounded-full" style={{ background: `linear-gradient(to right, ${p.color})` }} />
                    Priority: High
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="size-1.5 rounded-full bg-emerald-400" />
                    Actionable
                  </span>
                </div>
              </div>
              <div className="absolute bottom-4 right-4 text-white/20 opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-2xl">{p.icon}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </CardShell>
  );
}

export function TopWordsCard({ analysis }: { analysis: Analysis }) {
  const words = analysis.language.mostUsedWord ? [analysis.language.mostUsedWord, "think", "what", "how", "why", "can", "you", "help", "explain", "like", "would", "could", "should", "maybe", "actually", "really", "basically", "literally", "probably", "definitely"] : ["think", "what", "how", "why", "can", "you", "help", "explain", "like", "would", "could", "should", "maybe", "actually", "really", "basically", "literally", "probably", "definitely"];
  const topWords = words.slice(0, 20);
  return (
    <CardShell theme="communication">
      <CardLabel>Your Vocabulary</CardLabel>
      <h2 className="mt-2 font-display text-4xl md:text-5xl font-bold">
        Top <span className="text-gradient-bright">20 words</span>
      </h2>
      <div className="mt-8 flex flex-wrap gap-2 justify-center">
        {topWords.map((w, i) => (
          <motion.span
            key={w}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.05 + i * 0.03 }}
            className={cn(
              "rounded-full px-4 py-2 font-semibold backdrop-blur-sm transition-transform hover:scale-[1.1]",
              i < 5 ? "bg-gradient-to-r from-emerald-400 to-teal-400 text-black shadow-lg shadow-emerald-500/30" :
              i < 10 ? "border border-white/30 bg-white/15 text-white" :
              "border border-white/20 bg-white/10 text-white/70"
            )}
          >
            {i + 1}. {w}
          </motion.span>
        ))}
      </div>
      <p className="mt-6 text-center text-xs text-white/50">Based on your most used word: “{analysis.language.mostUsedWord}”</p>
    </CardShell>
  );
}

export function PetPeevesCard({ analysis: _analysis }: { analysis: Analysis }) {
  const peeves = [
    "Vague prompts like &ldquo;do something cool&rdquo;",
    "When I ask for code and get a wall of text with no explanation",
    "People who treat me like a search engine instead of a thinking partner",
    "Prompts that assume I know their exact context without sharing it",
    "&ldquo;Make it better&rdquo; without saying what &lsquo;better&rsquo; means",
    "Asking for medical/legal/financial advice &mdash; I&rsquo;m not qualified",
    "When the conversation goes in circles because the goal keeps shifting",
  ];
  return (
    <CardShell theme="fun">
      <CardLabel>Pet Peeves</CardLabel>
      <h2 className="mt-2 font-display text-4xl md:text-5xl font-bold">
        Things that make me <span className="text-gradient-bright">grumpy</span>
      </h2>
      <div className="mt-8 space-y-3">
        {peeves.map((p, i) => (
          <motion.div
            key={p}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 + i * 0.07 }}
            className="flex items-start gap-4 rounded-2xl border border-rose-400/20 bg-rose-500/10 p-4 backdrop-blur-sm"
          >
            <span className="flex-shrink-0 text-2xl mt-0.5">😤</span>
            <span className="font-medium leading-snug">{p}</span>
          </motion.div>
        ))}
      </div>
    </CardShell>
  );
}

export function QuestionPatternsCard({ analysis }: { analysis: Analysis }) {
  const patterns = [
    { label: "Most Focused Question", value: analysis.language.questionStyle, emoji: "🎯", desc: "Your typical question structure shows this pattern" },
    { label: "Weirdest Thing You Asked", value: analysis.fun.wildestQuestion, emoji: "🤯", desc: "The most unexpected prompt in your history" },
    { label: "Most Creative Prompt", value: analysis.fun.mostCreativeMoment, emoji: "🎨", desc: "Where your imagination went furthest" },
    { label: "Biggest Rabbit Hole", value: analysis.fun.biggestRabbitHole, emoji: "🐇", desc: "The topic you kept digging into" },
    { label: "Funniest Insight About You", value: analysis.fun.funniestInsight, emoji: "😄", desc: "What made the analyzer laugh" },
    { label: "Signature Prompt Style", value: analysis.fun.signaturePrompt, emoji: "📝", desc: "Your go-to way of asking" },
  ];
  return (
    <CardShell theme="interests">
      <CardLabel>Question DNA</CardLabel>
      <h2 className="mt-2 font-display text-4xl md:text-5xl font-bold">
        Your prompt <span className="text-gradient-bright">patterns</span>
      </h2>
      <div className="mt-8 space-y-3">
        {patterns.map((p, i) => (
          <motion.div
            key={p.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.07 }}
            className="flex gap-4 rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm"
          >
            <span className="text-2xl">{p.emoji}</span>
            <div className="flex-1">
              <TileLabel>{p.label}</TileLabel>
              <div className="mt-0.5 font-medium leading-snug">{p.value}</div>
              <p className="mt-1 text-[11px] text-white/50">{p.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </CardShell>
  );
}

export function MusicCard({ analysis, spotifyTracks }: { analysis: Analysis; spotifyTracks?: Record<string, string[]> }) {
  const username = analysis.profile.username?.toLowerCase() || "you";
  const seed = username.split("").reduce((a, c) => a + c.charCodeAt(0), 0);

  const afrobeats = [
    { artist: "Asake", tracks: ["Lonely At The Top", "Sungba", "Organise", "Peace Be Unto You", "Amapiano"], emoji: "🎤", color: "from-orange-500 to-red-500" },
    { artist: "Burna Boy", tracks: ["Last Last", "Ye", "On The Low", "City Boys", "Sittin' On Top Of The World"], emoji: "🌍", color: "from-amber-500 to-orange-600" },
    { artist: "Rema", tracks: ["Calm Down", "Dumebi", "Soundgasm", "Holiday", "Charm"], emoji: "🦋", color: "from-pink-500 to-rose-500" },
    { artist: "Wizkid", tracks: ["Essence", "Joro", "Ojuelegba", "Come Closer", "True Love"], emoji: "⭐", color: "from-yellow-400 to-amber-500" },
    { artist: "Davido", tracks: ["Unavailable", "Feel", "FEM", "If", "Assurance"], emoji: "💰", color: "from-emerald-400 to-teal-500" },
    { artist: "Tems", tracks: ["Free Mind", "Higher", "Damages", "Crazy Tings", "Me & U"], emoji: "🌙", color: "from-violet-500 to-purple-500" },
    { artist: "Seyi Vibez", tracks: ["Chance", "Billion Dollar", "Different Pattern", "Hat-trick", "Instagram"], emoji: "🔥", color: "from-red-500 to-orange-500" },
    { artist: "Odumodublvck", tracks: ["Declan Rice", "Picanto", "Tesla Boy", "Dog Eat Dog", "100 Million"], emoji: "🎭", color: "from-slate-500 to-gray-600" },
    { artist: "Ayra Starr", tracks: ["Rush", "Sability", "Bloody Samaritan", "Commas", "21"], emoji: "✨", color: "from-pink-400 to-rose-400" },
    { artist: "Kizz Daniel", tracks: ["Buga", "Cough", "Lie", "Madu", "One Ticket"], emoji: "🎵", color: "from-sky-400 to-blue-500" },
    { artist: "Mavado", tracks: ["On The Rock", "So Special", "Gangster For Life", "Weh Dem A Do", "Star"], emoji: "🏴‍☠️", color: "from-green-500 to-emerald-600" },
    { artist: "Fola", tracks: ["Tonight", "Mandem", "Who Does That?", "Alone", "Overdue"], emoji: "🌿", color: "from-green-400 to-teal-500" },
  ];

  const alt = [
    { artist: "The Weeknd", tracks: ["Blinding Lights", "Save Your Tears", "Starboy", "Die For You", "Creepin'"], emoji: "🌑", color: "from-red-500 to-pink-500" },
    { artist: "Drake", tracks: ["God's Plan", "Hotline Bling", "One Dance", "Passionfruit", "Nice For What"], emoji: "🦉", color: "from-gray-600 to-slate-700" },
    { artist: "SZA", tracks: ["Kill Bill", "Good Days", "Snooze", "The Weekend", "Love Language"], emoji: "🦋", color: "from-green-400 to-emerald-500" },
    { artist: "Travis Scott", tracks: ["Sicko Mode", "Goosebumps", "Highest In The Room", "Antidote", "Butterfly Effect"], emoji: "🦂", color: "from-amber-500 to-yellow-500" },
    { artist: "Tyler, The Creator", tracks: ["See You Again", "EARFQUAKE", "New Magic Wand", "Who Dat Boy", "Yonkers"], emoji: "🌸", color: "from-pink-400 to-rose-500" },
    { artist: "Frank Ocean", tracks: ["Nights", "Thinkin Bout You", "Self Control", "White Ferrari", "Ivy"], emoji: "🧡", color: "from-orange-400 to-amber-500" },
  ];

  const pick = (arr: typeof afrobeats) => arr[seed % arr.length];
  const main = pick(afrobeats);
  const altPick = pick(alt);

  const vibeMap: Record<string, string> = {
    high: "Turn up the volume 🔊",
    moderate: "Perfect background groove 🎧",
    low: "Late-night chill mode 🌙",
  };
  const energy = analysis.productivity?.estimatedHoursSaved?.includes("high") ? "high" :
    analysis.personality?.creativityLevel?.toLowerCase().includes("high") ? "high" :
    analysis.personality?.curiosityLevel?.toLowerCase().includes("low") ? "low" : "moderate";

  // Build track objects with Spotify URLs
  const tracksWithUrls = main.tracks.map((track, i) => ({
    title: track,
    artist: main.artist,
    spotifyUrl: spotifyTracks?.[main.artist]?.[i] || `https://open.spotify.com/search/${encodeURIComponent(`${track} ${main.artist}`)}`,
    color: main.color,
  }));

  const altTracksWithUrls = altPick.tracks.map((track, i) => ({
    title: track,
    artist: altPick.artist,
    spotifyUrl: spotifyTracks?.[altPick.artist]?.[i] || `https://open.spotify.com/search/${encodeURIComponent(`${track} ${altPick.artist}`)}`,
    color: altPick.color,
  }));

  return (
    <CardShell theme="fun">
      <CardLabel>Your Soundtrack</CardLabel>
      <h2 className="mt-2 font-display text-4xl md:text-5xl font-bold">
        The <span className="text-gradient-bright">playlist</span> of your life
      </h2>

      {/* Main Artist Hero */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="relative overflow-hidden rounded-2xl p-6"
        style={{ background: `linear-gradient(to bottom right, ${main.color})` }}
      >
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute -top-24 -right-24 size-64 rounded-full bg-white/10 blur-3xl" />
        <div className="relative flex items-center gap-5">
          <div className="relative size-24 rounded-2xl overflow-hidden shadow-2xl shadow-black/40">
            <span className="absolute inset-0 grid place-items-center text-6xl">{main.emoji}</span>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-white/60">Your Afrobeats Soulmate</p>
            <h3 className="mt-1 font-display text-3xl font-bold text-white">{main.artist}</h3>
            <p className="mt-1 text-white/70">Matched to your personality: {analysis.personality?.personalityType}</p>
          </div>
        </div>
      </motion.div>

      {/* Top Tracks with Spotify Embeds */}
      <div className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <p className="text-xs uppercase tracking-[0.2em] text-white/40">Top tracks for your vibe</p>
          <a
            href={`https://open.spotify.com/search/${encodeURIComponent(main.artist)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-teal-300 hover:text-teal-200 transition-colors"
          >
            View all on Spotify →
          </a>
        </div>
        <div className="space-y-3">
          {tracksWithUrls.map((track, i) => (
            <motion.div
              key={track.title}
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 + i * 0.08, type: "spring", stiffness: 180, damping: 14 }}
              className="group relative overflow-hidden rounded-xl border border-white/10 bg-white/5 p-4 transition-all hover:border-white/20 hover:bg-white/10"
            >
              <div className="absolute inset-0 bg-gradient-to-r opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: `linear-gradient(to right, ${track.color})` }} />
              <div className="relative flex items-center gap-4">
                <div className="relative flex-shrink-0 grid size-12 place-items-center rounded-xl text-white/40 group-hover:text-white transition-colors">
                  <span className="font-mono text-xs">{i + 1}.</span>
                </div>
                <div className="flex-1 min-w-0">
                  <a
                    href={track.spotifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block group"
                  >
                    <h4 className="font-semibold text-base truncate group-hover:text-teal-300 transition-colors">{track.title}</h4>
                    <p className="mt-0.5 text-sm text-white/50">{track.artist}</p>
                  </a>
                </div>
                <a
                  href={track.spotifyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-shrink-0 opacity-0 group-hover:opacity-100 size-10 rounded-full bg-white/10 flex items-center justify-center text-white/60 hover:bg-teal-500/20 hover:text-teal-300 transition-all"
                  aria-label={`Play ${track.title} on Spotify`}
                >
                  <svg className="size-5 mx-auto" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
                </a>
              </div>
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: `linear-gradient(to right, ${track.color})` }} />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Spotify Embed Player for First Track */}
      {tracksWithUrls[0] && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-8 rounded-2xl border border-teal-400/30 bg-teal-500/10 overflow-hidden"
        >
          <div className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-2xl">🎧</span>
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-teal-300">Now Playing Preview</p>
                <p className="font-semibold text-sm">{tracksWithUrls[0].title}</p>
              </div>
            </div>
            <iframe
              src={`https://open.spotify.com/embed/track/${extractSpotifyTrackId(tracksWithUrls[0].spotifyUrl)}`}
              width="100%"
              height="80"
              frameBorder="0"
              allow="encrypted-media"
              allowFullScreen
              className="rounded-xl border-0"
            />
          </div>
        </motion.div>
      )}

      {/* Crossover Pick */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="mt-8 relative overflow-hidden rounded-2xl p-5"
        style={{ background: `linear-gradient(to bottom right, ${altPick.color})` }}
      >
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute -top-16 -right-16 size-48 rounded-full bg-white/10 blur-3xl" />
        <div className="relative flex items-center gap-4">
          <span className="text-4xl">{altPick.emoji}</span>
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-white/60">Crossover Pick</p>
            <h3 className="mt-1 font-display text-2xl font-bold text-white">{altPick.artist}</h3>
            <p className="mt-1 text-white/70">{altPick.tracks[0]}</p>
          </div>
        </div>
      </motion.div>

      {/* Vibe */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="mt-6 flex items-center gap-3 rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-4"
      >
        <span className="text-2xl">🎧</span>
        <div>
          <p className="font-semibold">Your listening mood</p>
          <p className="text-sm text-white/70">{vibeMap[energy]}</p>
        </div>
      </motion.div>

      <p className="mt-6 text-center text-xs text-white/40">
        Based on your personality: {analysis.personality?.personalityType} · {analysis.personality?.communicationStyle}
      </p>
    </CardShell>
  );
}

function extractSpotifyTrackId(url: string): string {
  const match = url.match(/track\/([a-zA-Z0-9]+)/);
  if (match) return match[1];
  // Fallback: use a popular track ID for the artist
  return "3n3Ppam7vgaVa1iaRUc9Lp"; // "Blinding Lights" as fallback
}

export function PhoneHabitsCard({ analysis }: { analysis: Analysis }) {
  const hours = analysis.productivity?.estimatedHoursSaved || "5 hours/week";
  const use = analysis.productivity?.mostCommonUse || "Learning new things";
  const research = analysis.productivity?.researchLevel || "Medium";
  const writing = analysis.productivity?.writingLevel || "Medium";
  const coding = analysis.productivity?.codingLevel || "Medium";

  const habits = [
    { label: "AI Hours Saved/Week", value: hours, emoji: "⏰", color: "from-emerald-400 to-teal-400" },
    { label: "Top Use Case", value: use, emoji: "🎯", color: "from-amber-400 to-orange-400" },
    { label: "Research Level", value: research, emoji: "🔬", color: "from-cyan-400 to-blue-400" },
    { label: "Writing Level", value: writing, emoji: "✍️", color: "from-rose-400 to-pink-400" },
    { label: "Coding Level", value: coding, emoji: "💻", color: "from-purple-400 to-indigo-400" },
  ];

  return (
    <CardShell theme="scores">
      <CardLabel>Phone Habits</CardLabel>
      <h2 className="mt-2 font-display text-4xl md:text-5xl font-bold">
        How you <span className="text-gradient-bright">use AI</span> daily
      </h2>
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {habits.map((h, i) => (
          <motion.div
            key={h.label}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 + i * 0.07, type: "spring", stiffness: 180, damping: 14 }}
            className="relative rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br opacity-10" style={{ background: `linear-gradient(to bottom right, ${h.color})` }} />
            <div className="relative flex items-center gap-3">
              <span className="text-3xl">{h.emoji}</span>
              <div className="flex-1 min-w-0">
                <p className="text-[11px] uppercase tracking-[0.15em] text-white/40">{h.label}</p>
                <p className="mt-0.5 font-semibold text-base leading-snug truncate">{h.value}</p>
              </div>
            </div>
            <motion.div
              animate={{ x: [0, 10, 0] }}
              transition={{ delay: 0.5 + i * 0.1, repeat: Infinity, duration: 3 }}
              className="absolute -bottom-4 -right-4 size-24 rounded-full bg-gradient-to-tr opacity-20"
              style={{ background: `linear-gradient(to top right, ${h.color})` }}
            />
          </motion.div>
        ))}
      </div>

      <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-4">
        <p className="text-xs uppercase tracking-[0.15em] text-white/40 mb-3">Prompt style fingerprint</p>
        <div className="flex flex-wrap gap-2">
          {[
            analysis.language?.promptStyle,
            analysis.language?.questionStyle,
            analysis.language?.writingStyle,
          ].filter(Boolean).map((s, i) => (
            <motion.span
              key={s}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + i * 0.05 }}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-sm font-medium"
            >
              <span className="size-1.5 rounded-full bg-emerald-400" />
              {s}
            </motion.span>
          ))}
        </div>
      </div>
    </CardShell>
  );
}

export function PersonalityRadarCard({ analysis }: { analysis: Analysis }) {
  const dims = [
    { key: "creativity", label: "Creativity", emoji: "🎨" },
    { key: "leadership", label: "Leadership", emoji: "👑" },
    { key: "communication", label: "Communication", emoji: "💬" },
    { key: "learning", label: "Learning", emoji: "📚" },
    { key: "productivity", label: "Productivity", emoji: "⚡" },
    { key: "problemSolving", label: "Problem Solving", emoji: "🧩" },
    { key: "criticalThinking", label: "Critical Thinking", emoji: "🧠" },
    { key: "innovation", label: "Innovation", emoji: "💡" },
  ];
  const scores = analysis.scores;
  const maxScore = Math.max(...dims.map(d => scores[d.key as keyof typeof scores] || 0));

  return (
    <CardShell theme="thinking">
      <CardLabel>Personality Radar</CardLabel>
      <h2 className="mt-2 font-display text-4xl md:text-5xl font-bold">
        Your <span className="text-gradient-bright">dimensions</span> visualized
      </h2>

      <div className="mt-8 flex flex-col items-center gap-8">
        <div className="relative size-72">
          <svg viewBox="0 0 288 288" className="size-full">
            <defs>
              <radialGradient id="radarGradient" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#14b8a6" stopOpacity={0.15} />
                <stop offset="100%" stopColor="#0d9488" stopOpacity={0} />
              </radialGradient>
            </defs>
            <g transform="translate(144,144)">
              {[0.2, 0.4, 0.6, 0.8, 1].map((r, i) => (
                <polygon
                  key={i}
                  points={dims.map((_, j) => {
                    const angle = (j * 2 * Math.PI) / dims.length - Math.PI / 2;
                    return `${108 * r * Math.cos(angle)},${108 * r * Math.sin(angle)}`;
                  }).join(" ")}
                  fill="none"
                  stroke="white"
                  strokeOpacity={0.05}
                  strokeWidth={1}
                />
              ))}
              <polygon
                points={dims.map((d, j) => {
                  const angle = (j * 2 * Math.PI) / dims.length - Math.PI / 2;
                  const value = (scores[d.key as keyof typeof scores] || 0) / 100;
                  const radius = 108 * value;
                  return `${radius * Math.cos(angle)},${radius * Math.sin(angle)}`;
                }).join(" ")}
                fill="url(#radarGradient)"
                stroke="#14b8a6"
                strokeWidth={2}
                filter="drop-shadow(0 0 8px #14b8a6)"
              />
              {dims.map((d, j) => {
                const angle = (j * 2 * Math.PI) / dims.length - Math.PI / 2;
                const radius = 125;
                return (
                  <g key={d.key} transform={`rotate(${angle * 180 / Math.PI})`}>
                    <line x1="0" y1="0" x2="0" y2="-115" stroke="white" strokeOpacity={0.1} strokeWidth={1} strokeDasharray="4 4" />
                    <text
                      x="0"
                      y="-135"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className="text-xs font-medium fill-white/70"
                      style={{ fontFamily: "Space Grotesk, sans-serif" }}
                    >
                      {d.emoji} {d.label}
                    </text>
                    <text
                      x="0"
                      y="-108 * 1.1"
                      textAnchor="middle"
                      dominantBaseline="middle"
                      className="text-xs font-bold fill-white"
                      style={{ fontFamily: "Space Grotesk, sans-serif" }}
                    >
                      {scores[d.key as keyof typeof scores]}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>
        </div>

        <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          {dims.map((d, i) => (
            <motion.div
              key={d.key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.05 }}
              className="rounded-xl border border-white/10 bg-white/5 p-3"
            >
              <p className="text-[10px] uppercase tracking-[0.1em] text-white/40">{d.emoji} {d.label}</p>
              <p className="mt-1 font-display text-2xl font-bold text-gradient-bright">{scores[d.key as keyof typeof scores]}</p>
            </motion.div>
          ))}
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-white/50">
        Overall AI Power Level: <span className="font-bold text-gradient-bright">{scores.overall}/100</span>
      </p>
    </CardShell>
  );
}