"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Swords, ArrowRight } from "lucide-react";
import { Reveal } from "./shared";

export function CompareSection() {
  const router = useRouter();
  const [me, setMe] = useState("");
  const [them, setThem] = useState("");

  const battle = () => {
    const m = me.trim().toUpperCase();
    const t = them.trim().toUpperCase();
    if (m.length < 4 || t.length < 4) {
      toast.error("Enter both codes first.");
      return;
    }
    router.push(`/compare?me=${encodeURIComponent(m)}&them=${encodeURIComponent(t)}`);
  };

  return (
    <section className="relative px-4 py-24">
      <Reveal className="mx-auto max-w-5xl">
        <div className="relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-white/[0.035] px-6 py-14 text-center backdrop-blur-2xl md:px-14 md:py-20">
          <div aria-hidden className="absolute left-1/4 top-0 size-80 -translate-y-1/2 rounded-full bg-violet-400/25 blur-[110px]" />
          <div aria-hidden className="absolute bottom-0 right-1/4 size-80 translate-y-1/2 rounded-full bg-rose-400/20 blur-[110px]" />

          <span className="relative inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-4 py-1.5 text-xs font-semibold text-white/60">
            <Swords className="size-3.5 text-fuchsia-300" />
            Head-to-head
          </span>
          <h2 className="relative mt-5 font-display text-3xl font-bold tracking-tight md:text-5xl">
            Battle two <span className="text-gradient">auras.</span>
          </h2>
          <p className="relative mx-auto mt-4 max-w-md text-sm leading-relaxed text-white/50">
            Got a friend&apos;s code? Drop both codes below and see who has the
            higher AI power level. Winner takes the bragging rights.
          </p>

          <div className="relative mx-auto mt-9 flex max-w-3xl flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
            <div className="flex-1">
              <label className="mb-1.5 block text-left text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
                Your code
              </label>
              <Input
                value={me}
                onChange={(e) => setMe(e.target.value.toUpperCase())}
                placeholder="ABC123"
                maxLength={6}
                className="h-14 rounded-2xl border-white/10 bg-white/[0.05] text-center font-mono text-lg uppercase tracking-[0.25em] text-white placeholder:text-white/20 focus-visible:border-teal-400/50 focus-visible:ring-teal-400/20"
              />
            </div>

            <span className="mx-auto mt-1 grid size-11 shrink-0 place-items-center rounded-full border border-white/15 bg-gradient-to-br from-teal-400/20 to-rose-400/20 font-display text-sm font-black text-white/80 sm:mt-5">
              VS
            </span>

            <div className="flex-1">
              <label className="mb-1.5 block text-left text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
                Friend&apos;s code
              </label>
              <Input
                value={them}
                onChange={(e) => setThem(e.target.value.toUpperCase())}
                placeholder="XYZ789"
                maxLength={6}
                className="h-14 rounded-2xl border-white/10 bg-white/[0.05] text-center font-mono text-lg uppercase tracking-[0.25em] text-white placeholder:text-white/20 focus-visible:border-rose-400/50 focus-visible:ring-rose-400/20"
              />
            </div>

            <Button
              onClick={battle}
              className="mt-1 h-14 shrink-0 rounded-2xl bg-gradient-to-r from-teal-400 via-emerald-400 to-cyan-400 px-7 text-base font-bold text-black hover:from-teal-300 hover:via-emerald-300 hover:to-cyan-300 sm:mt-5"
            >
              Battle <ArrowRight className="ml-2 size-4" />
            </Button>
          </div>

          <p className="relative mt-6 text-xs text-white/30">
            Find codes on any share card — every report and Wrapped has one. No account needed.
          </p>
        </div>
      </Reveal>
    </section>
  );
}
