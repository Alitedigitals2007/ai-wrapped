import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, PenLine, Sparkles } from "lucide-react";
import { QUIZ_PACKS } from "@/lib/quiz/packs";
import { AppScene, AppTopBar, PageHeading } from "@/components/layout/app-shell";
import { Reveal } from "@/components/motion/reveal";

export const metadata: Metadata = {
  title: "Play a Quiz Pack — Aura",
  description:
    "Pick a ready-made quiz pack, answer about yourself in under a minute, and get a code to challenge your friends.",
};

const GLOWS = [
  "bg-rose-500/25",
  "bg-amber-500/25",
  "bg-emerald-500/25",
  "bg-fuchsia-500/25",
  "bg-sky-500/25",
];

const ICON_BG = [
  "from-rose-400/25 to-pink-400/10",
  "from-amber-400/25 to-orange-400/10",
  "from-emerald-400/25 to-teal-400/10",
  "from-fuchsia-400/25 to-purple-400/10",
  "from-sky-400/25 to-blue-400/10",
];

export default function PackIndexPage() {
  return (
    <AppScene accent="amber">
      <AppTopBar backLabel="Make your own" backHref="/quiz" />

      <div className="mx-auto mt-10 max-w-6xl">
        <Reveal>
          <PageHeading
            eyebrow="Ready-made packs"
            title={
              <>
                Pick a pack.
                <br />
                <span className="text-gradient-warm">Pass the phone.</span>
              </>
            }
            subtitle="No typing needed. Choose a pack, answer about yourself, and get a code to challenge your friends in under a minute."
          />
        </Reveal>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {QUIZ_PACKS.map((p, i) => (
            <Reveal key={p.id} delay={i * 0.06}>
              <Link
                href={`/quiz/pack/${p.id}`}
                className="group relative flex h-full min-h-[260px] flex-col overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-white/25 hover:bg-white/[0.06] hover:shadow-2xl hover:shadow-black/40"
              >
                <span
                  aria-hidden
                  className={`pointer-events-none absolute -right-16 -top-20 size-64 rounded-full blur-[90px] ${GLOWS[i % GLOWS.length]}`}
                />
                <div className="relative flex items-start justify-between">
                  <span
                    className={`grid size-14 place-items-center rounded-2xl bg-gradient-to-br text-3xl ring-1 ring-white/10 ${ICON_BG[i % ICON_BG.length]}`}
                  >
                    {p.emoji}
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-white/40">
                    {p.questions.length} questions
                  </span>
                </div>
                <h2 className="relative mt-6 font-display text-2xl font-bold tracking-tight">
                  {p.title}
                </h2>
                <p className="relative mt-2 text-sm leading-relaxed text-white/45">
                  {p.description}
                </p>
                <span className="relative mt-auto inline-flex items-center gap-2 pt-6 text-sm font-bold text-white/80 transition-all group-hover:gap-3 group-hover:text-amber-200">
                  Play this pack
                  <ArrowRight className="size-4 text-white/30 transition-colors group-hover:text-amber-300" />
                </span>
              </Link>
            </Reveal>
          ))}

          <Reveal delay={QUIZ_PACKS.length * 0.06}>
            <Link
              href="/quiz"
              className="group flex h-full min-h-[260px] flex-col items-start justify-between rounded-[2rem] border border-dashed border-white/15 bg-white/[0.02] p-6 transition-colors hover:border-amber-400/40 hover:bg-amber-400/[0.04]"
            >
              <span className="grid size-14 place-items-center rounded-2xl bg-white/[0.05] text-white/50 ring-1 ring-white/10">
                <PenLine className="size-6" />
              </span>
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-white/80">
                  Build your own
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-white/40">
                  Write custom questions about you and get a code in minutes.
                </p>
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-amber-300">
                  Create a quiz <Sparkles className="size-4" />
                </span>
              </div>
            </Link>
          </Reveal>
        </div>

        <Reveal delay={0.1} className="mt-14">
          <div className="grid gap-4 rounded-[2rem] border border-white/[0.08] bg-white/[0.025] p-6 sm:grid-cols-3 md:p-8">
            {[
              ["1", "Pick a pack", "Choose the relationship that fits."],
              ["2", "Answer honestly", "Tap what's true about you."],
              ["3", "Share the code", "Send it and watch the leaderboard."],
            ].map(([n, t, d]) => (
              <div key={n} className="flex items-start gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-full border border-amber-400/25 bg-amber-400/10 font-display text-sm font-bold text-amber-300">
                  {n}
                </span>
                <div>
                  <p className="text-sm font-semibold">{t}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-white/40">{d}</p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </AppScene>
  );
}
