"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { APP_NAME } from "@/lib/brand";
import { Reveal, SectionHeading } from "./shared";
import { ArrowRight, Sparkles, Zap, Brain, Users, Music, BarChart3 } from "lucide-react";
import { Stagger, StaggerItem } from "@/components/motion/reveal";

const steps = [
  {
    emoji: "👤",
    title: "Enter your name",
    text: "No account, no email, no signup. Just a display name.",
  },
  {
    emoji: "🎯",
    title: "Answer scenarios",
    text: "A few short situations — what you'd do, why, what you value.",
  },
  {
    emoji: "🧬",
    title: "Get 15 dimensions",
    text: "Extraversion to risk tolerance, measured from your choices.",
  },
  {
    emoji: "✨",
    title: "AI writes your story",
    text: "A warm, human narrative of your personality — not just labels.",
  },
  {
    emoji: "🔗",
    title: "Share & compare",
    text: "A public link, a PNG card, and head-to-head battles by code.",
  },
];

function StoryStack() {
  return (
    <div className="relative mx-auto mt-10 h-[480px] w-full max-w-md sm:h-[540px] lg:mt-0">
      <motion.div
        initial={{ opacity: 0, y: 40, rotate: -12 }}
        animate={{ opacity: 1, y: 0, rotate: -8 }}
        transition={{ duration: 0.9, delay: 0.2, ease: [0.21, 0.47, 0.32, 0.98] }}
        className="absolute right-0 top-4 h-[78%] w-[78%] overflow-hidden rounded-[2rem] border border-white/20 bg-gradient-to-br from-sky-600 via-blue-600 to-cyan-500 p-7 shadow-2xl shadow-sky-900/40"
      >
        <div className="absolute -right-16 -top-16 size-48 rounded-full bg-white/20 blur-3xl" />
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/60">AI Wrapped</p>
        <p className="mt-6 font-display text-5xl font-bold">94</p>
        <p className="text-xs text-white/60">AI power level</p>
        <div className="mt-8 space-y-3">
          {[89, 72, 94].map((w) => (
            <div key={w} className="h-1.5 overflow-hidden rounded-full bg-white/20">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${w}%` }}
                transition={{ duration: 1.2, delay: 0.3, ease: "easeOut" }}
                className="h-full rounded-full bg-white/90"
                style={{ width: `${w}%` }}
              />
            </div>
          ))}
        </div>
        <div className="mt-8 inline-flex rounded-full border border-white/25 bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider">
          Creative · Curious · Bold
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 40, rotate: 10 }}
        animate={{ opacity: 1, y: 0, rotate: 6 }}
        transition={{ duration: 0.9, delay: 0.35, ease: [0.21, 0.47, 0.32, 0.98] }}
        className="absolute left-0 top-20 h-[74%] w-[74%] overflow-hidden rounded-[2rem] border border-white/20 bg-gradient-to-br from-rose-600 via-pink-500 to-orange-500 p-7 shadow-2xl shadow-rose-900/40"
      >
        <div className="absolute -bottom-20 -left-20 size-52 rounded-full bg-amber-300/30 blur-3xl" />
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/60">Personality</p>
        <p className="mt-5 font-display text-3xl font-bold leading-tight">The Quiet Storm</p>
        <p className="mt-2 text-xs italic text-white/70">&ldquo;Calm on the surface, fireworks underneath.&rdquo;</p>
        <div className="mt-7 grid grid-cols-2 gap-2">
          {[
            ["Empathy", "92"],
            ["Curiosity", "88"],
            ["Risk", "47"],
            ["Focus", "81"],
          ].map(([k, v]) => (
            <motion.div
              key={k}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4, type: "spring", stiffness: 180, damping: 14 }}
              className="rounded-xl border border-white/20 bg-white/10 p-2.5"
            >
              <p className="text-[9px] uppercase tracking-wider text-white/55">{k}</p>
              <p className="font-display text-lg font-bold">{v}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 40, rotate: 4 }}
        animate={{ opacity: 1, y: 0, rotate: -2 }}
        transition={{ duration: 0.9, delay: 0.5, ease: [0.21, 0.47, 0.32, 0.98] }}
        className="absolute bottom-0 left-[11%] h-[68%] w-[78%] overflow-hidden rounded-[2rem] border border-white/25 bg-gradient-to-br from-teal-500 via-emerald-500 to-cyan-500 p-7 shadow-2xl shadow-emerald-900/50"
      >
        <div className="absolute -right-14 -top-14 size-44 rounded-full bg-white/25 blur-3xl" />
        <div className="flex items-center justify-between">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/65">Your Aura</p>
          <Sparkles className="size-4 text-white/80" />
        </div>
        <p className="mt-5 font-display text-5xl font-bold tracking-tight">ALITE</p>
        <p className="mt-1 text-xs text-white/70">2026 Personality Wrapped</p>
        <div className="mt-6 flex items-end justify-between">
          <div>
            <p className="text-[9px] uppercase tracking-wider text-white/55">Top strength</p>
            <p className="text-sm font-semibold">Creative intuition</p>
          </div>
          <div className="grid size-16 place-items-center rounded-full border-4 border-white/30 bg-black/15 font-display text-xl font-bold backdrop-blur-sm">
            94
          </div>
        </div>
        <div className="mt-5 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-xs text-white/80 backdrop-blur-sm">
          Your story is ready to be shared.
        </div>
      </motion.div>

      <div className="absolute -right-3 top-0 animate-pulse-glow text-2xl">✦</div>
      <div className="absolute -left-2 bottom-16 animate-pulse-glow text-lg text-cyan-200">✦</div>
    </div>
  );
}

export function Hero() {
  return (
    <section className="relative px-4 pb-28 pt-32 md:pt-44">
      <div className="mx-auto grid max-w-7xl items-start gap-14 lg:grid-cols-[1.05fr_0.95fr]">
        <div>
          <Stagger stagger={0.08} delay={0.08}>
            <StaggerItem>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-4 py-1.5 text-xs font-semibold text-white/65 backdrop-blur-xl">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-fuchsia-400 opacity-75" />
                  <span className="relative inline-flex size-2 rounded-full bg-fuchsia-400" />
                </span>
                Your 2026 personality era
              </span>
            </StaggerItem>

            <StaggerItem>
              <motion.h1
                className="font-display text-[3.5rem] font-bold leading-[0.92] tracking-tight sm:text-7xl lg:text-8xl"
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              >
                Know yourself.
                <br />
                Share the <span className="text-gradient-bright">plot twist.</span>
              </motion.h1>
            </StaggerItem>

            <StaggerItem>
              <motion.p
                className="mt-7 max-w-xl text-base leading-relaxed text-white/55 md:text-lg"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.2 }}
              >
                {APP_NAME} turns your answers and AI chats into cinematic, shareable stories.
                A personality test, friend quizzes, a daily ritual, AI Wrapped and financial
                insight — all in one place. No account. No email. Just you.
              </motion.p>
            </StaggerItem>

            <StaggerItem>
              <motion.div
                className="mt-10 flex flex-col gap-3 sm:flex-row sm:items-center"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.3 }}
              >
                <Link
                  href="/personality"
                  className="group inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-violet-500 via-fuchsia-500 to-orange-400 px-8 py-4 text-base font-bold text-white shadow-2xl shadow-fuchsia-500/30 transition-transform hover:scale-[1.02] active:scale-98"
                >
                  Take the test
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  href="/generate"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-8 py-4 text-base font-semibold text-white/85 backdrop-blur-xl transition-colors hover:bg-white/10 hover:text-white"
                >
                  Wrap my AI chats 🤖
                </Link>
              </motion.div>
            </StaggerItem>

            <StaggerItem>
              <motion.div
                className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-4 text-xs font-medium text-white/40"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.7, delay: 0.5 }}
              >
                <span className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-teal-400" /> 15 dimensions
                </span>
                <span className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-fuchsia-400" /> 18 story cards
                </span>
                <span className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-amber-400" /> Friend battles
                </span>
                <span className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-sky-400" /> 100% free
                </span>
                <span className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-rose-400" /> Spotify playlists
                </span>
              </motion.div>
            </StaggerItem>
          </Stagger>
        </div>

        <StoryStack />
      </div>

      <Reveal delay={0.3} className="mx-auto mt-24 max-w-7xl">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.04] backdrop-blur-xl md:grid-cols-4">
          {[
            ["18", "story cards per Wrapped"],
            ["15", "personality dimensions"],
            ["5", "ways to play"],
            ["0", "signups required"],
          ].map(([n, label]) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="border-white/[0.06] p-6 text-center md:border-l md:first:border-l-0"
            >
              <p className="font-display text-4xl font-bold text-gradient-bright md:text-5xl">{n}</p>
              <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.15em] text-white/40">
                {label}
              </p>
            </motion.div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

const options = [
  {
    href: "/personality",
    emoji: "🧠",
    title: "Personality Test",
    tag: "Explore",
    text: "Answer short scenarios, get 15 dimensions scored 0–100, and receive an AI-written report you can share by link.",
    cta: "Test my personality",
    glow: "bg-teal-500/25",
    iconBg: "from-teal-400/30 to-cyan-400/20",
    time: "~3 min",
    className: "md:col-span-1 lg:col-span-3",
    icon: Brain,
  },
  {
    href: "/quiz",
    emoji: "👀",
    title: "Who Knows Me Best?",
    tag: "Play",
    text: "Write your own questions about you, send the code, and see which friend really knows you best.",
    cta: "Make a quiz",
    glow: "bg-amber-500/25",
    iconBg: "from-amber-400/30 to-rose-400/20",
    time: "~2 min",
    className: "md:col-span-1 lg:col-span-3",
    icon: Users,
  },
  {
    href: "/generate",
    emoji: "🤖",
    title: "AI Wrapped",
    tag: "Classic",
    text: "Paste your AI chats and get an 18-card Wrapped story — personality, vocab, pet peeves, soundtrack, radar, career match & predictions.",
    cta: "Generate a Wrapped",
    glow: "bg-sky-500/25",
    iconBg: "from-sky-400/30 to-blue-400/20",
    time: "~30 sec",
    className: "lg:col-span-2",
    icon: Zap,
  },
  {
    href: "/daily",
    emoji: "🌅",
    title: "Daily Question",
    tag: "Ritual",
    text: "One new scenario every day. Pick your move, get an instant read, and build a habit of checking in with yourself.",
    cta: "Answer today's",
    glow: "bg-orange-500/25",
    iconBg: "from-orange-400/30 to-amber-400/20",
    time: "~10 sec",
    className: "lg:col-span-2",
    icon: Music,
  },
  {
    href: "/finsight",
    emoji: "📊",
    title: "FinSight",
    tag: "Money",
    text: "Upload your bank statement (Excel) and get cash flow charts, spending breakdown, pattern detection, risk scoring & AI explanations.",
    cta: "Analyze statement",
    glow: "bg-emerald-500/25",
    iconBg: "from-emerald-400/30 to-teal-400/20",
    time: "~1 min",
    className: "lg:col-span-2",
    icon: BarChart3,
  },
];

export function Choose() {
  return (
    <section id="choose" className="relative scroll-mt-28 px-4 py-28">
      <div className="mx-auto max-w-7xl">
        <Stagger>
          <StaggerItem>
            <SectionHeading
              eyebrow="Choose your rabbit hole"
              title={
                <>
                  Five ways to <span className="text-gradient-bright">meet yourself.</span>
                </>
              }
              subtitle="Start anywhere. Every experience is free, fast, and made to be shared."
            />
          </StaggerItem>

          <StaggerItem>
            <div className="mt-16 grid gap-4 md:grid-cols-2 lg:grid-cols-6">
              {options.map((o, i) => (
                <Reveal key={o.title} delay={i * 0.06} className={o.className}>
                  <Link
                    href={o.href}
                    className="group relative flex h-full min-h-[280px] flex-col overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.04] p-8 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-white/25 hover:bg-white/[0.06] hover:shadow-2xl hover:shadow-black/40"
                  >
                    <span className={`pointer-events-none absolute -right-16 -top-20 size-64 rounded-full blur-[90px] ${o.glow}`} />
                    <div className="relative flex items-center justify-between">
                      <span className={`grid size-14 place-items-center rounded-2xl bg-gradient-to-br text-3xl ring-1 ring-white/10 ${o.iconBg}`}>
                        {o.emoji}
                      </span>
                      <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-white/45">
                        {o.tag} · {o.time}
                      </span>
                    </div>
                    <h3 className="relative mt-8 font-display text-2xl font-bold tracking-tight md:text-3xl">
                      {o.title}
                    </h3>
                    <p className="relative mt-3 max-w-md text-sm leading-relaxed text-white/50">
                      {o.text}
                    </p>
                    <span className="relative mt-auto inline-flex items-center gap-2 pt-6 text-sm font-bold text-white/85 transition-all group-hover:gap-3 group-hover:text-white">
                      {o.cta}
                      <ArrowRight className="size-4 text-white/40 transition-transform group-hover:translate-x-0.5 group-hover:text-fuchsia-300" />
                    </span>
                  </Link>
                </Reveal>
              ))}
            </div>
          </StaggerItem>
        </Stagger>
      </div>
    </section>
  );
}

export function HowItWorks() {
  return (
    <section id="how" className="relative scroll-mt-28 px-4 py-28">
      <div className="mx-auto max-w-7xl">
        <Stagger>
          <StaggerItem>
            <SectionHeading
              eyebrow="How it works"
              title={
                <>
                  Five tiny steps. One <span className="text-gradient-bright">big reveal.</span>
                </>
              }
              subtitle="From your name to a shareable story in a few minutes. No account, no friction."
            />
          </StaggerItem>

          <StaggerItem>
            <div className="relative mt-20">
              <div aria-hidden className="absolute left-[8%] right-[8%] top-6 hidden h-px bg-gradient-to-r from-transparent via-white/20 to-transparent lg:block" />
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
                {steps.map((step, i) => (
                  <motion.div
                    key={step.title}
                    className="relative flex flex-col"
                    initial={{ opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-60px" }}
                    transition={{ duration: 0.5, delay: i * 0.08 }}
                  >
                    <div className="relative z-10 grid size-12 place-items-center rounded-full border border-white/15 bg-[#0b0d14] font-display text-sm font-bold text-fuchsia-300 shadow-lg shadow-black/40">
                      {String(i + 1).padStart(2, "0")}
                    </div>
                    <div className="mt-5 flex-1 rounded-3xl border border-white/[0.08] bg-white/[0.03] p-5 transition-colors hover:bg-white/[0.05]">
                      <div className="text-2xl">{step.emoji}</div>
                      <h3 className="mt-3 font-semibold leading-snug">{step.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-white/45">{step.text}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </StaggerItem>
        </Stagger>
      </div>
    </section>
  );
}