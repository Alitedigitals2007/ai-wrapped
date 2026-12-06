"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { Menu, X, ArrowUpRight } from "lucide-react";
import { APP_NAME } from "@/lib/brand";
import { cn } from "@/lib/utils";

export { Reveal } from "@/components/motion/reveal";

const links = [
  { href: "/personality", label: "Personality" },
  { href: "/quiz", label: "Quizzes" },
  { href: "/generate", label: "AI Wrapped" },
  { href: "/daily", label: "Daily" },
  { href: "/finsight", label: "FinSight" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-4">
      <div className="mx-auto mt-4 max-w-6xl">
        <div className="flex items-center justify-between gap-3 rounded-full border border-white/10 bg-black/40 px-4 py-2.5 shadow-2xl shadow-black/30 backdrop-blur-2xl md:px-5">
          <Link href="/" className="group flex shrink-0 items-center gap-2.5">
            <span className="relative grid size-9 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-violet-400 via-fuchsia-400 to-orange-300 text-sm font-black text-black">
              <span className="relative z-10">✦</span>
              <span className="absolute inset-0 bg-white/30 opacity-0 transition-opacity group-hover:opacity-100" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight">{APP_NAME}</span>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="rounded-full px-3.5 py-2 text-sm font-medium text-white/55 transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/personality"
              className="hidden rounded-full bg-white px-4 py-2 text-sm font-bold text-black transition-transform hover:scale-[1.03] active:scale-95 sm:inline-flex"
            >
              Start free
            </Link>
            <button
              onClick={() => setOpen((o) => !o)}
              aria-label="Toggle menu"
              aria-expanded={open}
              className="grid size-9 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-white/70 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {open && (
            <motion.nav
              initial={{ opacity: 0, y: -8, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.98 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="mt-2 overflow-hidden rounded-3xl border border-white/10 bg-black/80 p-3 shadow-2xl backdrop-blur-2xl lg:hidden"
            >
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium text-white/65 transition-colors hover:bg-white/[0.06] hover:text-white"
                >
                  {l.label}
                  <ArrowUpRight className="size-4 text-white/30" />
                </Link>
              ))}
              <Link
                href="/personality"
                onClick={() => setOpen(false)}
                className="mt-2 block rounded-2xl bg-gradient-to-r from-violet-400 to-fuchsia-400 px-4 py-3 text-center text-sm font-bold text-black"
              >
                Start free ✦
              </Link>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}

export function BackgroundFX() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute -left-40 -top-40 size-[36rem] rounded-full bg-violet-500/25 blur-[150px] animate-float-slow" />
      <div className="absolute -right-40 top-1/4 size-[32rem] rounded-full bg-fuchsia-500/20 blur-[150px] animate-float-slower" />
      <div className="absolute bottom-0 left-1/3 size-[30rem] rounded-full bg-orange-500/15 blur-[150px] animate-float-slow" />
      <div className="absolute bottom-1/4 -left-24 size-[26rem] rounded-full bg-teal-500/10 blur-[150px] animate-float-slower" />
      <div className="absolute inset-0 bg-grid opacity-50" />
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  className,
}: {
  eyebrow: string;
  title: React.ReactNode;
  subtitle?: string;
  className?: string;
}) {
  return (
    <div className={cn("text-center", className)}>
      <p className="eyebrow">{eyebrow}</p>
      <h2 className="mt-4 font-display text-3xl font-bold tracking-tight md:text-5xl">{title}</h2>
      {subtitle && (
        <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/50 md:text-base">
          {subtitle}
        </p>
      )}
    </div>
  );
}
