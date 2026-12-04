"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toPng, toBlob } from "html-to-image";
import { toast } from "sonner";
import type { Analysis } from "@/lib/analysis/types";
import { AI_EMOJI } from "@/lib/analysis/prompt";
import {
  WelcomeCard,
  PersonalityCard,
  ThinkingCard,
  ScoresCard,
  CommunicationCard,
  InterestsCard,
  StrengthsCard,
  FunFactsCard,
  AchievementsCard,
  CareerCard,
  PredictionsCard,
  TopWordsCard,
  PetPeevesCard,
  QuestionPatternsCard,
  MusicCard,
  PhoneHabitsCard,
  PersonalityRadarCard,
  CardShell,
  THEME_AMBIENT,
} from "./cards";
import { Music, VolumeX, Volume2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Pause,
  Play,
  RefreshCw,
  Share2,
  Swords,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { APP_NAME, WRAPPED_FEATURE_NAME } from "@/lib/brand";

interface ViewerProps {
  id: string;
  code?: string | null;
  username: string;
  aiUsed: string;
  aiEmoji: string;
  analysis: Analysis;
}

const CARD_TITLES = [
  "Welcome",
  "Personality",
  "Thinking Style",
  "Scores",
  "Communication",
  "Interests",
  "Strengths",
  "Fun Facts",
  "Achievements",
  "Career",
  "Predictions",
  "Top 20 Words",
  "Pet Peeves",
  "Question DNA",
  "Your Soundtrack",
  "Phone Habits",
  "Personality Radar",
  "Your Share Card",
];

const CARD_THEMES = [
  "welcome",
  "personality",
  "thinking",
  "scores",
  "communication",
  "interests",
  "strengths",
  "fun",
  "achievements",
  "career",
  "predictions",
  "communication",
  "fun",
  "interests",
  "fun",
  "scores",
  "thinking",
  "share",
  "fun",
  "achievements",
  "career",
  "predictions",
  "communication",
  "fun",
  "interests",
  "share",
];

const STORY_DURATION_MS = 9000;

function MusicPlayer({ analysis, onOpenPlaylist }: { analysis: Analysis; onOpenPlaylist: () => void }) {
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscillatorsRef = useRef<OscillatorNode[]>([]);
  const gainNodeRef = useRef<GainNode | null>(null);
  const [playing, setPlaying] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const playingRef = useRef(playing);

  useEffect(() => { playingRef.current = playing; }, [playing]);

  const seed = useMemo(() => {
    const username = analysis.profile.username?.toLowerCase() || "you";
    return username.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  }, [analysis.profile.username]);

  const baseFreq = useMemo(() => 55 * Math.pow(2, (seed % 12) / 12), [seed]);
  const scale = useMemo(() => [1, 9/8, 5/4, 4/3, 3/2, 5/3, 15/8, 2], []);

  const start = useCallback(() => {
    if (audioCtxRef.current) return;
    const AudioCtor = window.AudioContext || (window as typeof window & { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtor();
    audioCtxRef.current = ctx;
    const gain = ctx.createGain();
    gain.gain.value = 0.08;
    gain.connect(ctx.destination);
    gainNodeRef.current = gain;

    scale.forEach((ratio) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = baseFreq * ratio;
      osc.connect(gain);
      osc.start();
      oscillatorsRef.current.push(osc);
    });

    const lfo = ctx.createOscillator();
    lfo.type = "sine";
    lfo.frequency.value = 0.15;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.3;
    lfo.connect(lfoGain).connect(gain.gain);
    lfo.start();
    oscillatorsRef.current.push(lfo);

    playingRef.current = true;
    setPlaying(true);
  }, [baseFreq, scale]);

  const stop = useCallback(() => {
    oscillatorsRef.current.forEach((o) => { try { o.stop(); } catch {} });
    oscillatorsRef.current = [];
    if (audioCtxRef.current) {
      audioCtxRef.current.close();
      audioCtxRef.current = null;
    }
    gainNodeRef.current = null;
    playingRef.current = false;
    setPlaying(false);
  }, []);

  const toggle = useCallback(() => {
    if (!enabled) { setEnabled(true); return; }
    if (playingRef.current) stop(); else start();
  }, [enabled, start, stop]);

  useEffect(() => {
    if (enabled && !playingRef.current) start();
    else if (!enabled && playingRef.current) stop();
    return () => { if (playingRef.current) stop(); };
  }, [enabled, start, stop]);

  if (!enabled) {
    return (
      <button
        onClick={() => setEnabled(true)}
        className="group inline-flex items-center gap-1.5 rounded-full bg-black/35 px-3 py-1.5 text-[11px] font-semibold text-white/70 backdrop-blur-md transition-colors hover:bg-black/50 hover:text-white"
        aria-label="Enable ambient music"
      >
        <Music className="size-3.5" />
        <span className="hidden sm:inline">Vibe</span>
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={toggle}
        className="grid size-8 place-items-center rounded-full bg-black/35 text-white/90 backdrop-blur-md transition-colors hover:bg-black/50"
        aria-label={playing ? "Pause ambient" : "Play ambient"}
      >
        {playing ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />}
      </button>
      <button
        onClick={onOpenPlaylist}
        className="group inline-flex items-center gap-1.5 rounded-full bg-black/35 px-3 py-1.5 text-[11px] font-semibold text-white/70 backdrop-blur-md transition-colors hover:bg-black/50 hover:text-white"
        aria-label="Open playlist"
      >
        <ExternalLink className="size-3.5" />
        <span className="hidden sm:inline">Playlist</span>
      </button>
      <span className="hidden sm:inline text-[11px] text-white/50">
        {playing ? "♪ Ambient on" : "Ambient off"}
      </span>
    </div>
  );
}

function EngineBadge({ engine }: { engine?: string }) {
  if (engine === "groq")
    return (
      <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-white/60">
        ⚡ Analyzed with Groq
      </p>
    );
  if (engine === "openai")
    return (
      <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-white/60">
        ✦ Analyzed with OpenAI
      </p>
    );
  return (
    <p className="mt-3 text-[11px] uppercase tracking-[0.2em] text-white/60">
      ⚙️ Local analysis mode
    </p>
  );
}

function ShareCardView({
  username,
  aiUsed,
  analysis,
  code,
}: {
  username: string;
  aiUsed: string;
  analysis: Analysis;
  code?: string | null;
}) {
  const a = analysis;
  return (
    <CardShell theme="share">
      <div className="my-auto text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-white/60">Your 2026 {WRAPPED_FEATURE_NAME}</p>
        <h2 className="mt-2 font-display text-5xl md:text-6xl font-bold text-gradient-bright">
          {username}
        </h2>
        <p className="mt-2 text-white/70">
          {AI_EMOJI[aiUsed] ?? "🤖"} {aiUsed}
        </p>

        {code && (
          <div className="mt-5 inline-flex items-center gap-3 rounded-full border border-white/30 bg-white/15 px-5 py-2.5 backdrop-blur-sm">
            <span className="text-white/60">CODE: </span>
            <span className="font-display text-xl font-bold tracking-[0.2em]">{code}</span>
          </div>
        )}

        <div className="mt-6 grid grid-cols-2 gap-3 text-left">
          {[
            ["AI Personality", a.personality.personalityType],
            ["Top Strength", a.strengths[0] ?? "—"],
            ["Top Interest", a.interests.topTopics[0] ?? "—"],
            ["Best Badge", a.achievements[0] ?? "—"],
          ].map(([label, value]) => (
            <div
              key={label}
              className="rounded-2xl border border-white/20 bg-white/10 p-4 backdrop-blur-sm"
            >
              <div className="text-[11px] uppercase tracking-wider text-white/55">{label}</div>
              <div className="mt-1 font-semibold text-sm leading-snug">{value}</div>
            </div>
          ))}
        </div>

        <div className="mt-6 inline-flex items-center gap-3 rounded-full border border-white/25 bg-black/30 px-6 py-3 backdrop-blur-sm">
          <span className="text-xs uppercase tracking-wider text-white/60">Overall</span>
          <span className="font-display text-3xl font-bold text-gradient-bright">{a.scores.overall}</span>
          <span className="text-xs text-white/60">/100</span>
        </div>

        <EngineBadge engine={a.profile.engine} />

        <p className="mt-6 text-[11px] uppercase tracking-[0.25em] text-white/60">
          Generated by {APP_NAME}
        </p>
        <p className="mt-2 text-[11px] uppercase tracking-[0.25em] text-white/50">
          Built by Alite ·{" "}
          <a
            href="https://wa.me/2349154681851?text=Well%20done%20on%20AI%20Wrapped%2C%20Alite!"
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-300/90 hover:text-emerald-200 transition-colors normal-case tracking-normal"
          >
            Say hi on WhatsApp 💬
          </a>
        </p>
      </div>
    </CardShell>
  );
}

function StoryProgress({
  total,
  index,
  progressRef,
  onSelect,
}: {
  total: number;
  index: number;
  progressRef: React.RefObject<HTMLSpanElement | null>;
  onSelect: (i: number) => void;
}) {
  return (
    <div className="flex gap-1.5" role="tablist" aria-label="Wrapped cards">
      {Array.from({ length: total }).map((_, i) => (
        <button
          key={i}
          type="button"
          role="tab"
          aria-selected={i === index}
          aria-label={`Card ${i + 1}: ${CARD_TITLES[i]}`}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(i);
          }}
          className="group relative h-4 flex-1"
        >
          <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-white/25 transition-all group-hover:h-1.5">
            <span
              className="absolute inset-y-0 left-0 w-full origin-left rounded-full bg-white/90"
              style={{ transform: `scaleX(${i < index ? 1 : 0})` }}
            />
            {i === index && (
              <span
                ref={progressRef}
                className="absolute inset-y-0 left-0 w-full origin-left rounded-full bg-white"
                style={{ transform: "scaleX(0)" }}
              />
            )}
          </span>
        </button>
      ))}
    </div>
  );
}

export default function WrappedViewer(props: ViewerProps) {
  const { id, code, username, aiUsed, aiEmoji, analysis } = props;
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [holding, setHolding] = useState(false);
  const [restartToken, setRestartToken] = useState(0);
  const reducedMotion = useSyncExternalStore(
    (onChange) => {
      const query = window.matchMedia("(prefers-reduced-motion: reduce)");
      query.addEventListener("change", onChange);
      return () => query.removeEventListener("change", onChange);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );
  const [busy, setBusy] = useState<"download" | "share" | "download-all" | null>(null);
  const [compareOpen, setCompareOpen] = useState(false);
  const [friendCode, setFriendCode] = useState("");
  const cardRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLSpanElement | null>(null);
  const elapsedRef = useRef(0);
  const pointerRef = useRef<{
    x: number;
    y: number;
    t: number;
    moved: boolean;
    holdTimer: ReturnType<typeof setTimeout> | null;
  } | null>(null);
  const holdingRef = useRef(false);
  const total = CARD_TITLES.length;

  const setHold = useCallback((value: boolean) => {
    holdingRef.current = value;
    setHolding(value);
  }, []);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  const captions = useMemo(() => {
    return [
      `${username}'s ${WRAPPED_FEATURE_NAME} — discover how AI sees you ✨`,
      `My AI personality is ${analysis.personality.personalityType} (${analysis.personality.aiArchetype})`,
      `My thinking style: ${analysis.personality.thinkingStyle} — how I think, per ${APP_NAME}`,
      `My AI Power Level: ${analysis.scores.overall}/100 🚀`,
      `My AI voiceprint: I mostly say "${analysis.language.mostUsedWord}"`,
      `I'm into ${analysis.interests.topTopics.slice(0, 3).join(", ")}`,
      `My top strength: ${analysis.strengths[0] ?? "Curiosity"} 💪`,
      `Fun fact about me: ${analysis.fun.funniestInsight}`,
      `Badges I unlocked: ${analysis.achievements.slice(0, 3).join(", ")} 🏅`,
      `Best career match for me: ${analysis.career.topMatch}`,
      `My next skill: ${analysis.prediction.nextSkill} 🚀`,
      `My AI personality is ${analysis.personality.personalityType} with an overall score of ${analysis.scores.overall}. Discover how AI sees you`,
    ];
  }, [analysis, username]);

  const goNext = useCallback(() => {
    setDirection(1);
    setIndex((i) => Math.min(i + 1, total - 1));
  }, [total]);

  const goPrev = useCallback(() => {
    setDirection(-1);
    setIndex((i) => Math.max(i - 1, 0));
  }, []);

  const goTo = useCallback(
    (i: number) => {
      if (i === index) {
        elapsedRef.current = 0;
        if (progressRef.current) progressRef.current.style.transform = "scaleX(0)";
        setRestartToken((t) => t + 1);
        return;
      }
      setDirection(i > index ? 1 : -1);
      setIndex(i);
    },
    [index]
  );

  const startStory = useCallback(() => {
    setStarted(true);
    setPaused(reducedMotion);
    setIndex(0);
  }, [reducedMotion]);

  useEffect(() => {
    elapsedRef.current = 0;
    if (progressRef.current) progressRef.current.style.transform = "scaleX(0)";
  }, [index]);

  const autoAdvancing = started && !paused && !holding && !reducedMotion;

  useEffect(() => {
    if (!autoAdvancing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const delta = Math.min(now - last, 250);
      last = now;
      elapsedRef.current = Math.min(elapsedRef.current + delta, STORY_DURATION_MS);
      const progress = elapsedRef.current / STORY_DURATION_MS;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress})`;
      }
      if (progress >= 1) {
        if (index < total - 1) goNext();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [autoAdvancing, index, total, goNext, restartToken]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select")) return;
      if (!started) {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          startStory();
        }
        return;
      }
      if (e.key === "ArrowRight" || e.key === "l" || e.key === "j") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft" || e.key === "h" || e.key === "k") {
        e.preventDefault();
        goPrev();
      } else if (e.key === " " || e.key === "p") {
        e.preventDefault();
        setPaused((p) => !p);
      } else if (e.key === "Home" || e.key === "0") {
        e.preventDefault();
        goTo(0);
      } else if (e.key === "End" || e.key === "9") {
        e.preventDefault();
        goTo(total - 1);
      } else if (e.key >= "1" && e.key <= "8") {
        e.preventDefault();
        goTo(parseInt(e.key, 10) - 1);
      } else if (e.key === "?") {
        e.preventDefault();
        toast("←/h/k: prev · →/l/j: next · Space/p: pause · 1-9: jump · Home/0: first · End/9: last · ?: help", { duration: 4000 });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [started, startStory, goNext, goPrev, goTo, total]);

  const onPointerDown = (e: React.PointerEvent<HTMLElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const target = e.target as HTMLElement;
    if (target.closest("a, button, input, textarea, select, [role='button']")) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* capture is best-effort */
    }
    pointerRef.current = {
      x: e.clientX,
      y: e.clientY,
      t: Date.now(),
      moved: false,
      holdTimer: setTimeout(() => {
        if (pointerRef.current && !pointerRef.current.moved) {
          setHold(true);
        }
      }, 220),
    };
  };

  const clearPointer = () => {
    const pointer = pointerRef.current;
    if (pointer?.holdTimer) clearTimeout(pointer.holdTimer);
    pointerRef.current = null;
  };

  const onPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const pointer = pointerRef.current;
    if (!pointer) return;
    if (Math.abs(e.clientX - pointer.x) > 10 || Math.abs(e.clientY - pointer.y) > 10) {
      pointer.moved = true;
      if (pointer.holdTimer) {
        clearTimeout(pointer.holdTimer);
        pointer.holdTimer = null;
      }
      if (holdingRef.current) setHold(false);
    }
  };

  const haptic = (style: "light" | "medium" | "heavy" = "light") => {
    if ("vibrate" in navigator) {
      navigator.vibrate(style === "light" ? 8 : style === "medium" ? 16 : 32);
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLElement>) => {
    const pointer = pointerRef.current;
    const wasHolding = holdingRef.current;
    clearPointer();
    if (wasHolding) setHold(false);
    if (!pointer) return;
    const dx = e.clientX - pointer.x;
    const dy = e.clientY - pointer.y;
    const dt = Date.now() - pointer.t;
    const velocity = Math.abs(dx) / Math.max(dt, 16);

    const swipeThreshold = 50;
    const velocityThreshold = 0.3;

    if (Math.abs(dx) > swipeThreshold && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0 && index < total - 1) {
        goNext(); haptic("medium");
      } else if (dx > 0 && index > 0) {
        goPrev(); haptic("medium");
      }
      return;
    }

    if (velocity > velocityThreshold && Math.abs(dx) > 20) {
      if (dx < 0 && index < total - 1) {
        goNext(); haptic("light");
      } else if (dx > 0 && index > 0) {
        goPrev(); haptic("light");
      }
      return;
    }

    if (Math.abs(dx) > 10 || Math.abs(dy) > 10) return;
    if (wasHolding) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    if (x < 0.32) { goPrev(); haptic("light"); }
    else if (x > 0.68) { goNext(); haptic("light"); }
    else { setPaused((p) => !p); haptic("light"); }
  };

  const onPointerCancel = () => {
    clearPointer();
    setHold(false);
  };

  const fileName = useMemo(() => {
    const slug = CARD_TITLES[index]
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    return `${username.toLowerCase().replace(/\s+/g, "-")}-${slug}.png`;
  }, [index, username]);

  const downloadAll = async () => {
    if (!cardRef.current) return;
    setBusy("download-all");
    const originalIndex = index;
    try {
      for (let i = 0; i < total; i++) {
        setIndex(i);
        await new Promise((r) => setTimeout(r, 150));
        if (!cardRef.current) continue;
        const slug = CARD_TITLES[i]
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
        const fn = `${username.toLowerCase().replace(/\s+/g, "-")}-${slug}.png`;
        const dataUrl = await toPng(cardRef.current, { pixelRatio: 2, cacheBust: true });
        const link = document.createElement("a");
        link.download = fn;
        link.href = dataUrl;
        link.click();
        await new Promise((r) => setTimeout(r, 100));
      }
      toast.success(`Saved all ${total} cards as PNGs!`);
    } catch {
      toast.error("Couldn't render some images. Try again.");
    } finally {
      setIndex(originalIndex);
      setBusy(null);
    }
  };

  const downloadPng = async () => {
    if (!cardRef.current) return;
    setBusy("download");
    try {
      const dataUrl = await toPng(cardRef.current, {
        pixelRatio: 2,
        cacheBust: true,
      });
      const link = document.createElement("a");
      link.download = fileName;
      link.href = dataUrl;
      link.click();
      toast.success(`Saved ${CARD_TITLES[index]} as PNG!`);
    } catch {
      toast.error("Couldn't render the image. Try again.");
    } finally {
      setBusy(null);
    }
  };

  const shareCard = async () => {
    if (!cardRef.current) return;
    setBusy("share");
    try {
      const blob = await toBlob(cardRef.current, {
        pixelRatio: 2,
        cacheBust: true,
      });
      if (!blob) throw new Error("no blob");
      const file = new File([blob], fileName, { type: "image/png" });
      const caption = captions[index];
      if (typeof navigator.share === "function" && navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: `${username}'s ${WRAPPED_FEATURE_NAME}`, text: caption });
          return;
        } catch {
          /* user cancelled */
        }
      }
      const link = document.createElement("a");
      link.download = file.name;
      link.href = URL.createObjectURL(blob);
      link.click();
      URL.revokeObjectURL(link.href);
      try {
        await navigator.clipboard.writeText(caption);
        toast.success("Image saved + caption copied!");
      } catch {
        toast.success("Image saved!");
      }
    } catch {
      toast.error("Couldn't render the image. Try again.");
    } finally {
      setBusy(null);
    }
  };

  const shareLink = async () => {
    const url = `${window.location.origin}/wrapped/${id}`;
    const text = `${captions[total - 1]} → ${url}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: `${username}'s ${WRAPPED_FEATURE_NAME}`, text, url });
        return;
      } catch {
        /* user cancelled */
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      toast.success("Link copied to clipboard!");
    } catch {
      toast.error("Couldn't copy automatically.");
    }
  };

  const startCompare = async () => {
    const fc = friendCode.trim().toUpperCase();
    if (fc.length < 4) return;
    try {
      const res = await fetch(`/api/lookup?code=${encodeURIComponent(fc)}`);
      if (res.status === 404) {
        toast.error(`No wrap found with code "${fc}". Double-check it.`);
        return;
      }
      if (!res.ok) throw new Error("lookup failed");
      setCompareOpen(false);
      router.push(`/compare?me=${encodeURIComponent(code ?? "")}&them=${encodeURIComponent(fc)}`);
    } catch {
      toast.error("Couldn't reach the compare service.");
    }
  };

  const cards = [
    <WelcomeCard key="w" username={username} aiUsed={aiUsed} aiEmoji={aiEmoji} date={new Date().getFullYear().toString()} />,
    <PersonalityCard key="p" analysis={analysis} />,
    <ThinkingCard key="t" analysis={analysis} />,
    <ScoresCard key="s" analysis={analysis} />,
    <CommunicationCard key="c" analysis={analysis} />,
    <InterestsCard key="i" analysis={analysis} />,
    <StrengthsCard key="st" analysis={analysis} />,
    <FunFactsCard key="f" analysis={analysis} />,
    <AchievementsCard key="a" analysis={analysis} />,
    <CareerCard key="ca" analysis={analysis} />,
    <PredictionsCard key="pr" analysis={analysis} />,
    <TopWordsCard key="tw" analysis={analysis} />,
    <PetPeevesCard key="pp" analysis={analysis} />,
    <QuestionPatternsCard key="qp" analysis={analysis} />,
    <MusicCard key="mu" analysis={analysis} />,
    <PhoneHabitsCard key="ph" analysis={analysis} />,
    <PersonalityRadarCard key="rd" analysis={analysis} />,
    <ShareCardView key="share" username={username} aiUsed={aiUsed} analysis={analysis} code={code} />,
  ];

  const isLast = index === total - 1;
  const ambient = THEME_AMBIENT[CARD_THEMES[index]] ?? "#0d9488";

  return (
    <main className="fixed inset-0 z-50 overflow-hidden bg-[#07080c] text-white">
      <motion.div
        aria-hidden
        animate={{ backgroundColor: ambient }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="pointer-events-none absolute -top-1/4 left-1/2 size-[38rem] -translate-x-1/2 rounded-full opacity-35 blur-[150px]"
      />
      <motion.div
        aria-hidden
        animate={{ backgroundColor: ambient }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="pointer-events-none absolute -bottom-1/3 -right-1/4 size-[34rem] rounded-full opacity-20 blur-[150px]"
      />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(7,8,12,0.55)_100%)]" />

      <div className="absolute inset-0 flex items-center justify-center md:p-5">
        <section
          aria-label={`${username}'s ${WRAPPED_FEATURE_NAME}`}
          className={cn(
            "wrapped-stage relative h-full w-full touch-pan-y select-none overflow-hidden bg-black",
            "md:h-[min(90vh,880px)] md:w-auto md:aspect-[9/16] md:rounded-[2.25rem] md:ring-1 md:ring-white/15",
            "md:shadow-[0_40px_120px_-24px_rgba(0,0,0,0.9)]"
          )}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerCancel}
          onContextMenu={(e) => {
            const target = e.target as HTMLElement;
            if (!target.closest("a, button, input, textarea")) e.preventDefault();
          }}
        >
          <AnimatePresence initial={false} custom={direction}>
            <motion.div
              key={index}
              custom={direction}
              initial={{ opacity: 0, x: direction * 90, scale: 0.985, rotate: direction * 1.5 }}
              animate={{ opacity: 1, x: 0, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, x: direction * -90, scale: 0.985, rotate: direction * -1.5 }}
              transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
              style={{ transformOrigin: "center center" }}
              className="absolute inset-0"
            >
              <div ref={cardRef} className="h-full w-full">
                {cards[index]}
              </div>
            </motion.div>
          </AnimatePresence>

          <header className="absolute inset-x-0 top-0 z-30 p-3 pt-[max(0.75rem,env(safe-area-inset-top))] md:p-4">
            <StoryProgress
              total={total}
              index={index}
              progressRef={progressRef}
              onSelect={goTo}
            />
            <div className="mt-3 flex items-center justify-between gap-2">
              <Link
                href="/"
                className="inline-flex items-center gap-1.5 rounded-full bg-black/35 px-3 py-1.5 text-[11px] font-semibold text-white/90 backdrop-blur-md transition-colors hover:bg-black/50"
              >
                🪄 {APP_NAME}
              </Link>
              <MusicPlayer analysis={analysis} onOpenPlaylist={() => {
                const username = analysis.profile.username?.toLowerCase() || "you";
                const seed = username.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
                const afrobeats = ["Asake", "Burna Boy", "Rema", "Wizkid", "Davido", "Tems", "Seyi Vibez", "Odumodublvck", "Ayra Starr", "Kizz Daniel", "Mavado", "Fola"];
                const artist = afrobeats[seed % afrobeats.length];
                const url = `https://open.spotify.com/search/${encodeURIComponent(artist)}`;
                window.open(url, "_blank", "noopener,noreferrer");
              }} />
              <div className="flex items-center gap-1.5">
                <span
                  aria-live="polite"
                  className="rounded-full bg-black/35 px-2.5 py-1 text-[11px] font-medium tabular-nums text-white/80 backdrop-blur-md"
                >
                  {index + 1} / {total}
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setPaused((p) => !p);
                  }}
                  aria-label={paused ? "Play" : "Pause"}
                  className="grid size-8 place-items-center rounded-full bg-black/35 text-white/90 backdrop-blur-md transition-colors hover:bg-black/55"
                >
                  {paused ? <Play className="size-4" /> : <Pause className="size-4" />}
                </button>
                <Link
                  href="/"
                  aria-label="Close Wrapped"
                  className="grid size-8 place-items-center rounded-full bg-black/35 text-white/90 backdrop-blur-md transition-colors hover:bg-black/55"
                >
                  <X className="size-4" />
                </Link>
              </div>
            </div>
          </header>

          <AnimatePresence>
            {started && (paused || holding) && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="pointer-events-none absolute inset-0 z-20 grid place-items-center"
              >
                <span className="inline-flex items-center gap-2 rounded-full bg-black/55 px-4 py-2 text-sm font-medium text-white shadow-lg backdrop-blur-md">
                  <Pause className="size-4" /> Paused
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="absolute inset-x-0 bottom-0 z-30 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:p-4">
            <div className="rounded-2xl border border-white/15 bg-black/45 p-2 backdrop-blur-xl">
              {isLast ? (
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={downloadPng}
                    disabled={busy !== null}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-bold text-black transition-transform hover:scale-[1.02] disabled:opacity-60"
                  >
                    <Download className="size-3.5" />
                    {busy === "download" ? "Rendering..." : "Download PNG"}
                  </button>
                  <button
                    type="button"
                    onClick={shareCard}
                    disabled={busy !== null}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-xs font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-white/15 disabled:opacity-60"
                  >
                    <Share2 className="size-3.5" /> Share
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFriendCode("");
                      setCompareOpen(true);
                    }}
                    disabled={!code}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-2 text-xs font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-white/15 disabled:opacity-40"
                  >
                    <Swords className="size-3.5" /> Compare
                  </button>
                  <button
                    type="button"
                    onClick={shareLink}
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-white/70 transition-colors hover:text-white"
                  >
                    Copy link
                  </button>
                  <Link
                    href="/generate"
                    className="inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium text-white/70 transition-colors hover:text-white"
                  >
                    <RefreshCw className="size-3.5" /> Again
                  </Link>
                </div>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={goPrev}
                    disabled={index === 0}
                    aria-label="Previous card"
                    className="grid size-9 shrink-0 place-items-center rounded-full text-white/80 transition-colors hover:bg-white/10 disabled:opacity-30"
                  >
                    <ChevronLeft className="size-5" />
                  </button>
                  <div className="min-w-0 flex-1 text-center">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/55">
                      {CARD_TITLES[index]}
                    </p>
                    <p className="truncate text-[11px] text-white/80">{captions[index]}</p>
                  </div>
                  <button
                    type="button"
                    onClick={shareCard}
                    disabled={busy !== null}
                    aria-label="Share this card"
                    className="grid size-8 shrink-0 place-items-center rounded-full text-white/80 transition-colors hover:bg-white/10 disabled:opacity-40"
                  >
                    <Share2 className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={downloadPng}
                    onMouseDown={(e) => { e.currentTarget.dataset.press = "1"; setTimeout(() => { if (e.currentTarget.dataset.press === "1") downloadAll(); }, 600); }}
                    onMouseUp={(e) => { e.currentTarget.dataset.press = "0"; }}
                    onMouseLeave={(e) => { e.currentTarget.dataset.press = "0"; }}
                    onTouchStart={(e) => { e.currentTarget.dataset.press = "1"; setTimeout(() => { if (e.currentTarget.dataset.press === "1") downloadAll(); }, 600); }}
                    onTouchEnd={(e) => { e.currentTarget.dataset.press = "0"; }}
                    disabled={busy !== null}
                    aria-label="Download this card (hold for all)"
                    className="grid size-8 shrink-0 place-items-center rounded-full text-white/80 transition-colors hover:bg-white/10 disabled:opacity-40"
                  >
                    <Download className="size-4" />
                    {busy === "download-all" && <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] bg-black/80 px-2 py-1 rounded whitespace-nowrap">Saving all…</span>}
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next card"
                    className="grid size-9 shrink-0 place-items-center rounded-full text-white/80 transition-colors hover:bg-white/10"
                  >
                    <ChevronRight className="size-5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          <AnimatePresence>
            {!started && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35 }}
                className="absolute inset-0 z-40 grid place-items-center bg-black/55 p-6 backdrop-blur-md"
              >
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15, duration: 0.45 }}
                  className="w-full max-w-sm text-center"
                >
                  <p className="text-[11px] uppercase tracking-[0.35em] text-white/55">
                    {APP_NAME} presents
                  </p>
                  <h1 className="mt-4 font-display text-4xl font-bold leading-tight md:text-5xl">
                    Your 2026
                    <br />
                    <span className="text-gradient-bright">{WRAPPED_FEATURE_NAME}</span>
                  </h1>
                  <p className="mt-3 text-sm text-white/70">
                    {username} · powered by {aiUsed}
                  </p>
                  <Button
                    size="lg"
                    onClick={startStory}
                    className="mt-8 h-14 w-full rounded-full bg-white text-base font-bold text-black hover:bg-white/90"
                  >
                    <Play className="mr-2 size-5 fill-current" /> Play my Wrapped
                  </Button>
                  <p className="mt-5 text-xs leading-relaxed text-white/55">
                    {total} cards · about 2 minutes
                    <br />
                    Tap the sides to move · hold anywhere to pause
                  </p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      </div>

      <Dialog
        open={compareOpen}
        onOpenChange={(open) => {
          setCompareOpen(open);
          if (!open) setFriendCode("");
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Compare with a friend 🥊</DialogTitle>
            <DialogDescription>
              Ask your friend for their {WRAPPED_FEATURE_NAME} code and paste it below. Your code:{" "}
              <span className="inline-flex items-center gap-1 font-mono font-bold text-foreground">
                {code ?? "—"}
              </span>
            </DialogDescription>
          </DialogHeader>
          <Input
            value={friendCode}
            onChange={(e) => setFriendCode(e.target.value.toUpperCase())}
            placeholder="e.g. KC7F2M"
            maxLength={6}
            className="h-12 text-center font-mono text-lg uppercase tracking-[0.3em]"
            onKeyDown={(e) => {
              if (e.key === "Enter" && friendCode.length >= 4) startCompare();
            }}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setCompareOpen(false)}>Cancel</Button>
            <Button
              disabled={friendCode.trim().length < 4}
              onClick={() => startCompare()}
              className="bg-gradient-to-r from-teal-600 to-emerald-600"
            >
              <Swords className="mr-1.5 size-4" /> Compare
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
