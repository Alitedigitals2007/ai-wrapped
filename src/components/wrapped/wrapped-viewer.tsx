"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toPng, toBlob } from "html-to-image";
import { toast } from "sonner";
import type { Analysis } from "@/lib/analysis/types";
import { AI_EMOJI, engineEmoji, engineLabel } from "@/lib/analysis/prompt";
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
  SummaryCardView,
  MessagesSentCard,
  MessagesReceivedCard,
  IdeasExploredCard,
  TopFeaturesCard,
  TopTopicsCard,
  CARD_ORDER,
  STORY_DURATION_MS,
} from "./cards";
import { Music, Sparkles } from "lucide-react";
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
  spotifyTracks?: Record<string, string[]>;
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
          aria-label={"Card " + (i + 1)}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(i);
          }}
          className="group relative h-4 flex-1"
        >
          <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-white/25 transition-all group-hover:h-1.5">
            <span
              className="absolute inset-y-0 left-0 w-full origin-left rounded-full bg-white/90"
              style={{ transform: "scaleX(" + (i < index ? 1 : 0) + ")" }}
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

// ============================================
// BACKGROUND MUSIC PLAYER - Persistent, auto-playing, shuffles through admin tracks
// ============================================

function BackgroundMusicPlayer({ spotifyTracks, started, onTrackChange }: { 
  spotifyTracks?: Record<string, string[]>; 
  started: boolean; 
  onTrackChange?: (track: { title: string; artist: string } | null) => void 
}) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const playlistRef = useRef<{ trackId: string; title: string; artist: string }[]>([]);
  const currentIndexRef = useRef(0);
  const isPlayingRef = useRef(false);
  const messageListenerRef = useRef<((event: MessageEvent) => void) | null>(null);
  const trackDurationTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Build flat playlist from admin tracks
  useEffect(() => {
    if (!spotifyTracks) {
      playlistRef.current = [];
      return;
    }
    const tracks: { trackId: string; title: string; artist: string }[] = [];
    for (const [artist, urls] of Object.entries(spotifyTracks)) {
      if (urls && urls.length > 0) {
        for (const url of urls.slice(0, 5)) {
          const match = url.match(/track\/([a-zA-Z0-9]+)/);
          if (match) {
            tracks.push({
              trackId: match[1],
              title: extractTrackTitleFromUrl(url) || `Track`,
              artist,
            });
          }
        }
      }
    }
    // Shuffle the playlist
    for (let i = tracks.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [tracks[i], tracks[j]] = [tracks[j], tracks[i]];
    }
    playlistRef.current = tracks;
    currentIndexRef.current = 0;
  }, [spotifyTracks]);

  const loadTrack = (index: number) => {
    const playlist = playlistRef.current;
    if (playlist.length === 0 || !iframeRef.current) return;
    
    const track = playlist[index];
    if (!track) return;
    
    console.log('[BackgroundMusic] Loading track:', track.title, 'by', track.artist);
    iframeRef.current.src = `https://open.spotify.com/embed/track/${track.trackId}?utm_source=generator&theme=0&autoplay=1`;
    onTrackChange?.({ title: track.title, artist: track.artist });
    isPlayingRef.current = true;
    
    // Fallback: advance track after estimated duration if Spotify message doesn't fire
    if (trackDurationTimeoutRef.current) clearTimeout(trackDurationTimeoutRef.current);
    trackDurationTimeoutRef.current = setTimeout(() => {
      console.log('[BackgroundMusic] Fallback timeout - advancing to next track');
      playNext();
    }, 180000); // 3 minutes max per track
  };

  const playNext = () => {
    const playlist = playlistRef.current;
    if (playlist.length === 0) return;
    currentIndexRef.current = (currentIndexRef.current + 1) % playlist.length;
    loadTrack(currentIndexRef.current);
  };

  // Handle Spotify embed messages (track end, etc.)
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== "https://open.spotify.com") return;
      try {
        const data = typeof event.data === "string" ? JSON.parse(event.data) : event.data;
        console.log('[BackgroundMusic] Spotify message:', data);
        if (data && (data.type === "playback_ended" || data.type === "track_end" || data.event === "track_end")) {
          console.log('[BackgroundMusic] Track ended via Spotify message');
          playNext();
        }
      } catch {}
    };
    window.addEventListener("message", handleMessage);
    messageListenerRef.current = handleMessage;
    return () => {
      if (messageListenerRef.current) {
        window.removeEventListener("message", messageListenerRef.current);
      }
    };
  }, []);

  // Start playing when wrapped begins
  useEffect(() => {
    if (started && !isPlayingRef.current && playlistRef.current.length > 0) {
      console.log('[BackgroundMusic] Started = true, loading first track');
      loadTrack(0);
    } else if (!started && isPlayingRef.current) {
      // Pause when not started
      if (iframeRef.current) {
        iframeRef.current.src = "about:blank";
      }
      isPlayingRef.current = false;
      if (trackDurationTimeoutRef.current) clearTimeout(trackDurationTimeoutRef.current);
    }
  }, [started]);

  // Check if we have any tracks to play
  const hasTracks = spotifyTracks && Object.values(spotifyTracks).some(urls => urls && urls.length > 0);
  if (!hasTracks) return null;

  return (
    <div className="fixed inset-0 -z-10 pointer-events-none" aria-hidden="true">
      <iframe
        ref={iframeRef}
        src="about:blank"
        width="320"
        height="80"
        frameBorder="0"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        className="opacity-0 pointer-events-none"
        title="Background music player"
      />
    </div>
  );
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

function MusicPlayer({ onOpen }: { onOpen: () => void }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="inline-flex items-center gap-1.5 rounded-full bg-black/35 px-3 py-1.5 text-[11px] font-semibold text-white/80 backdrop-blur-md transition-colors hover:bg-black/55 hover:text-white"
      aria-label="Open your soundtrack card"
    >
      <Music className="size-3.5" />
      <span className="hidden sm:inline">Soundtrack</span>
    </button>
  );
}

function EngineBadge({ engine }: { engine?: string }) {
  return (
    <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] uppercase tracking-[0.2em] text-white/60">
      {engineEmoji(engine)} Analyzed with {engineLabel(engine)}
    </p>
  );
}


export default function WrappedViewer(props: ViewerProps) {
  const { id, code, username, aiUsed, aiEmoji, analysis, spotifyTracks } = props;
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [musicOpen, setMusicOpen] = useState(false);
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
  const cardRef = useRef<HTMLDivElement | null>(null);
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
      `${username}'s ${WRAPPED_FEATURE_NAME} — discover how AI sees you`,
      `My AI personality is ${analysis.personality.personalityType} (${analysis.personality.aiArchetype})`,
      `My thinking style: ${analysis.personality.thinkingStyle}`,
      `My AI Power Level: ${analysis.scores.overall}/100`,
      `My AI voiceprint: I mostly say "${analysis.language.mostUsedWord}"`,
      `I'm into ${analysis.interests.topTopics.slice(0, 3).join(", ")}`,
      `My top strength: ${analysis.strengths[0] ?? "Curiosity"}`,
      `Fun fact: ${analysis.fun.funniestInsight}`,
      `Badges unlocked: ${analysis.achievements.slice(0, 3).join(", ")}`,
      `Best career match: ${analysis.career.topMatch}`,
      `My next skill: ${analysis.prediction.nextSkill}`,
      `My top ${20} words: ${analysis.language.mostUsedWord}...`,
      `Pet peeve: ${analysis.fun.funniestInsight?.slice(0, 50)}`,
      `Question pattern: ${analysis.language.questionStyle}`,
      `Soundtrack matched to ${analysis.personality.personalityType}`,
      `AI saves me ${analysis.productivity?.estimatedHoursSaved ?? "hours"}/week`,
      `Strongest: ${Object.entries(analysis.scores).sort((a,b)=>b[1]-a[1])[0][0]}`,
      `Ready to share your ${WRAPPED_FEATURE_NAME}`,
    ];
  }, [analysis, username]);

  const goNext = useCallback(() => {
    setDirection(1);
    setMusicOpen(false);
    setIndex((i) => Math.min(i + 1, total - 1));
  }, [total]);

  const goPrev = useCallback(() => {
    setDirection(-1);
    setMusicOpen(false);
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
      setMusicOpen(false);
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

  const autoAdvancing = started && !paused && !holding && !reducedMotion && !musicOpen;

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
    if (target.closest(`a, button, input, textarea, select, [role="button"]`)) return;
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

  const setCardRef = (node: HTMLDivElement | null) => {
    if (node) cardRef.current = node;
  };

  const getCardShell = () => {
    if (!cardRef.current) return null;
    return cardRef.current.querySelector('[data-card-shell]') as HTMLDivElement | null;
  };

  const downloadAll = async () => {
    const shell = getCardShell();
    if (!shell) return;
    setBusy("download-all");
    const originalIndex = index;
    try {
      for (let i = 0; i < total; i++) {
        setIndex(i);
        await new Promise((r) => setTimeout(r, 520));
        const currentShell = getCardShell();
        if (!currentShell) continue;
        const slug = CARD_TITLES[i]
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");
        const fn = `${username.toLowerCase().replace(/\s+/g, "-")}-${slug}.png`;
        const dataUrl = await toPng(currentShell, { pixelRatio: 2, cacheBust: true });
        const link = document.createElement("a");
        link.download = fn;
        link.href = dataUrl;
        link.click();
        await new Promise((r) => setTimeout(r, 120));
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
    const shell = getCardShell();
    if (!shell) return;
    setBusy("download");
    try {
      const dataUrl = await toPng(shell, {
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
    const shell = getCardShell();
    if (!shell) return;
    setBusy("share");
    try {
      const blob = await toBlob(shell, {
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
    <MessagesSentCard key="ms" analysis={analysis} />,
    <MessagesReceivedCard key="mr" analysis={analysis} />,
    <IdeasExploredCard key="ie" analysis={analysis} />,
    <TopFeaturesCard key="tf" analysis={analysis} />,
    <TopTopicsCard key="tt" analysis={analysis} />,
    <MusicCard key="mu" analysis={analysis} spotifyTracks={spotifyTracks} onPlayerOpen={setMusicOpen} />,
    <PhoneHabitsCard key="ph" analysis={analysis} />,
    <PersonalityRadarCard key="rd" analysis={analysis} />,
    <SummaryCardView key="sm" analysis={analysis} />,
  ];

  const isLast = index === total - 1;
  return (
    <main className="fixed inset-0 z-50 overflow-hidden bg-[#07080c] text-white">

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
          {/* Background Music Player - Auto-plays admin tracks continuously */}
          <BackgroundMusicPlayer spotifyTracks={spotifyTracks} started={started} />
          
          <AnimatePresence initial={false} custom={direction}>
            <motion.div
              key={index}
              custom={direction}
              initial={{ opacity: 0, x: direction * 46 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: direction * -46 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0"
            >
              <div
                ref={setCardRef}
                className="h-full w-full"
                style={{ "--wrapped-bottom-space": isLast ? "9.5rem" : "6rem" } as React.CSSProperties}
              >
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
                <Sparkles className="size-3.5 text-fuchsia-300" />
                {APP_NAME}
              </Link>
              <MusicPlayer onOpen={() => goTo(14)} />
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
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="pointer-events-none absolute inset-0 z-20 grid place-items-center"
              >
                <span className="inline-flex items-center gap-2 rounded-full bg-black/55 px-4 py-2 text-sm font-medium text-white shadow-lg backdrop-blur-md">
                  <Pause className="size-4" /> Paused
                </span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="absolute inset-x-0 bottom-0 z-30 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:p-4">
            <div className="rounded-xl border border-white/12 bg-black/55 p-2 backdrop-blur-xl">
              {isLast ? (
                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={downloadPng}
                      disabled={busy !== null}
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-white px-3 text-xs font-bold text-black transition-colors hover:bg-white/90 disabled:opacity-60"
                    >
                      <Download className="size-3.5" />
                      {busy === "download" ? "Rendering..." : "Download card"}
                    </button>
                    <button
                      type="button"
                      onClick={downloadAll}
                      disabled={busy !== null}
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-white/10 px-3 text-xs font-semibold text-white ring-1 ring-white/15 transition-colors hover:bg-white/15 disabled:opacity-60"
                    >
                      <Download className="size-3.5" />
                      {busy === "download-all" ? "Saving all..." : `Download all ${total}`}
                    </button>
                    <button
                      type="button"
                      onClick={shareCard}
                      disabled={busy !== null}
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-white/10 px-3 text-xs font-semibold text-white ring-1 ring-white/15 transition-colors hover:bg-white/15 disabled:opacity-60"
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
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg bg-white/10 px-3 text-xs font-semibold text-white ring-1 ring-white/15 transition-colors hover:bg-white/15 disabled:opacity-40"
                    >
                      <Swords className="size-3.5" /> Compare
                    </button>
                  </div>
                  <div className="flex items-center justify-center gap-5 text-[11px] font-medium text-white/55">
                    <button type="button" onClick={shareLink} className="transition-colors hover:text-white">
                      Copy link
                    </button>
                    <Link href="/generate" className="inline-flex items-center gap-1 transition-colors hover:text-white">
                      <RefreshCw className="size-3" /> Start over
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={goPrev}
                    disabled={index === 0}
                    aria-label="Previous card"
                    className="grid size-9 shrink-0 place-items-center rounded-lg text-white/75 transition-colors hover:bg-white/10 disabled:opacity-30"
                  >
                    <ChevronLeft className="size-5" />
                  </button>
                  <div className="min-w-0 flex-1 px-1 text-center">
                    <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-white/50">
                      {CARD_TITLES[index]}
                    </p>
                    <p className="truncate text-[11px] text-white/75">{captions[index]}</p>
                  </div>
                  <button
                    type="button"
                    onClick={downloadPng}
                    disabled={busy !== null}
                    aria-label="Download this card"
                    className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-white px-2.5 text-[11px] font-bold text-black transition-colors hover:bg-white/90 disabled:opacity-50"
                  >
                    <Download className="size-3.5" />
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={shareCard}
                    disabled={busy !== null}
                    aria-label="Share this card"
                    className="grid size-9 shrink-0 place-items-center rounded-lg bg-white/10 text-white/80 ring-1 ring-white/12 transition-colors hover:bg-white/15 disabled:opacity-40"
                  >
                    <Share2 className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next card"
                    className="grid size-9 shrink-0 place-items-center rounded-lg text-white/75 transition-colors hover:bg-white/10"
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
                className="absolute inset-0 z-40 grid place-items-center bg-[#0b0714]/80 p-6 backdrop-blur-sm"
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
                    <span className="text-white">{WRAPPED_FEATURE_NAME}</span>
                  </h1>
                  <p className="mt-3 text-sm text-white/70">
                    {username} · powered by {aiUsed}
                  </p>
                  <Button
                    size="lg"
                    onClick={startStory}
                    className="mt-8 h-14 w-full rounded-xl bg-white text-base font-bold text-black hover:bg-white/90"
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
              className="bg-white text-black hover:bg-white/90"
            >
              <Swords className="mr-1.5 size-4" /> Compare
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}
