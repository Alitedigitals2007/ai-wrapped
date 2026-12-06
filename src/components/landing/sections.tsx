"use client";

import Link from "next/link";
import { ArrowRight, MessageCircle } from "lucide-react";
import { APP_NAME } from "@/lib/brand";
import { Reveal, SectionHeading } from "./shared";

const features = [
  {
    emoji: "🧠",
    title: "15 personality dimensions",
    text: "Extraversion, openness, risk tolerance, empathy, ambition and more — measured 0–100 from your choices.",
  },
  {
    emoji: "👀",
    title: "Who knows me best?",
    text: "Write your own questions about you, share the code, and let friends battle for the top of your leaderboard.",
  },
  {
    emoji: "✨",
    title: "AI-written narrative",
    text: "An LLM turns your scores and written answers into a warm, human story — archetype, styles, strengths and blind spots.",
  },
  {
    emoji: "🔗",
    title: "Shareable everything",
    text: "Every report and quiz gets a public URL and a 6-character code. Send it to anyone — no account needed.",
  },
  {
    emoji: "📸",
    title: "Download as PNG",
    text: "Beautiful Wrapped-style cards, downloadable as PNGs for your stories, dates and group chats.",
  },
  {
    emoji: "🥊",
    title: "Head-to-head battles",
    text: "Battle two reports (or two AI Wraps) by code and see whose personality wins on the scoreboard.",
  },
  {
    emoji: "🌅",
    title: "A question a day",
    text: "A new scenario every day. Pick your move, get an instant read, and keep a tiny ritual of self-reflection.",
  },
  {
    emoji: "📊",
    title: "Financial intelligence",
    text: "Upload Excel statements, get cash flow charts, spending categories, pattern detection, risk scores and AI explanations.",
  },
];

export function Features() {
  return (
    <section id="features" className="relative scroll-mt-28 px-4 py-24">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Everything in one aura"
          title={
            <>
              More than a test. <span className="text-gradient">A whole playground.</span>
            </>
          }
          subtitle="Five experiences, one design language, and a share card for every side of you."
        />

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f, i) => (
            <Reveal key={f.title} delay={i * 0.05}>
              <div className="group h-full rounded-3xl border border-white/[0.08] bg-white/[0.03] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.055]">
                <div className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-white/10 to-white/[0.02] text-2xl ring-1 ring-white/10 transition-transform duration-300 group-hover:scale-110">
                  {f.emoji}
                </div>
                <h3 className="mt-5 font-semibold leading-snug">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/45">{f.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CTA() {
  return (
    <section className="relative px-4 py-24">
      <Reveal className="mx-auto max-w-6xl">
        <div className="relative overflow-hidden rounded-[2.5rem] border border-white/15 bg-gradient-to-br from-violet-500/25 via-fuchsia-500/15 to-orange-500/20 px-6 py-16 text-center shadow-2xl shadow-black/40 md:px-12 md:py-24">
          <div aria-hidden className="absolute -left-24 -top-24 size-96 rounded-full bg-fuchsia-400/30 blur-[120px]" />
          <div aria-hidden className="absolute -bottom-32 -right-20 size-96 rounded-full bg-fuchsia-400/20 blur-[120px]" />
          <div aria-hidden className="absolute inset-0 bg-dots opacity-20" />

          <p className="relative eyebrow">No account. No email. No excuses.</p>
          <h2 className="relative mx-auto mt-5 max-w-3xl font-display text-4xl font-bold leading-[1.02] tracking-tight md:text-6xl">
            Your aura is <span className="text-gradient-bright">waiting.</span>
          </h2>
          <p className="relative mx-auto mt-5 max-w-lg text-sm leading-relaxed text-white/60 md:text-base">
            Take the test, wrap your AI chats, challenge your friends, or read your money.
            The only thing missing is you.
          </p>
          <div className="relative mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/personality"
              className="group inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-base font-bold text-black transition-transform hover:scale-[1.03] active:scale-95"
            >
              Start with the test
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/generate"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.06] px-8 py-4 text-base font-semibold text-white backdrop-blur-xl transition-colors hover:bg-white/10"
            >
              Generate AI Wrapped 🤖
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

const faqs = [
  {
    q: "Do I need an account?",
    a: "Nope. The personality test works entirely with your name — no email, no password, no signup. Your report is stored so you can share it and come back to it.",
  },
  {
    q: "How does it know my personality?",
    a: "You answer short scenario questions (situations, decisions, values, conflicts) plus a few written prompts. We score 15 dimensions from your choices, then an LLM writes a human-readable report from the pattern.",
  },
  {
    q: "Is this a scientific test?",
    a: "It's a personality mirror, not a clinical assessment. It identifies patterns and tendencies in your responses — a useful nudge to reflect, not a verdict on who you are.",
  },
  {
    q: "Can I download or share my report?",
    a: "Absolutely. Every report gets a public link and a 6-character code. Cards download as PNG images, and two reports can be compared head-to-head by code.",
  },
  {
    q: "What if I skip all the written questions?",
    a: "You can leave the written questions blank — your dimension scores still work. Answering them just lets the AI write a warmer, more personal report.",
  },
];

export function FAQ() {
  return (
    <section id="faq" className="relative scroll-mt-28 px-4 py-24">
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <Reveal>
          <div className="lg:sticky lg:top-28">
            <p className="eyebrow">FAQ</p>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight md:text-5xl">
              Questions,
              <br />
              <span className="text-gradient">answered.</span>
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/45">
              Everything you might wonder before you hand over your personality. Spoiler:
              it stays yours.
            </p>
            <Link
              href="/personality"
              className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-fuchsia-300 transition-colors hover:text-fuchsia-200"
            >
              Just try it <ArrowRight className="size-4" />
            </Link>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="space-y-3">
          {faqs.map((f) => (
            <details
              key={f.q}
              className="group rounded-2xl border border-white/[0.08] bg-white/[0.03] px-6 py-4 transition-colors open:border-white/15 open:bg-white/[0.05]"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                {f.q}
                <span className="grid size-7 shrink-0 place-items-center rounded-full border border-white/10 text-white/50 transition-transform duration-300 group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-white/50">{f.a}</p>
            </details>
          ))}
        </Reveal>
      </div>
    </section>
  );
}

export function Footer() {
  const APP_URL = "myalite.vercel.app";
  return (
    <footer className="relative mt-10 border-t border-white/[0.06] px-4 pb-10 pt-14">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" className="flex items-center gap-2.5">
              <span className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-violet-400 via-fuchsia-400 to-orange-300 text-sm font-black text-black">
                ✦
              </span>
              <span className="font-display text-lg font-bold tracking-tight">{APP_NAME}</span>
            </Link>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/40">
              Know yourself. Share the plot twist. Five playful ways to see who you really are.
            </p>
            <a
              href={`https://${APP_URL}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-white/60 transition-colors hover:text-white"
            >
              {APP_URL}
              <ArrowRight className="size-3.5 -rotate-45" />
            </a>
          </div>

          {[
            {
              label: "Explore",
              links: [
                ["Personality test", "/personality"],
                ["AI Wrapped", "/generate"],
                ["Daily question", "/daily"],
              ],
            },
            {
              label: "Play",
              links: [
                ["Make a quiz", "/quiz"],
                ["Quiz packs", "/quiz/pack"],
                ["Compare codes", "/compare"],
              ],
            },
            {
              label: "More",
              links: [
                ["FinSight", "/finsight"],
                ["How it works", "#how"],
                ["Admin", "/admin/login"],
              ],
            },
          ].map((col) => (
            <div key={col.label}>
              <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-white/35">
                {col.label}
              </p>
              <ul className="mt-4 space-y-2.5">
                {col.links.map(([label, href]) => (
                  <li key={label}>
                    <Link
                      href={href}
                      className="text-sm text-white/50 transition-colors hover:text-white"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/[0.06] pt-6 text-xs text-white/35 md:flex-row">
          <p>Know yourself. Share it. © {new Date().getFullYear()} {APP_NAME}.</p>
          <p className="flex items-center gap-2">
            Built by <span className="font-semibold text-white/60">Alite</span>
            <a
              href="https://wa.me/2349154681851?text=Well%20done%20on%20AI%20Wrapped%2C%20Alite!"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-fuchsia-300 transition-colors hover:text-fuchsia-200"
              aria-label="Message Alite on WhatsApp"
            >
              <MessageCircle className="size-3.5" />
              Say hi
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
