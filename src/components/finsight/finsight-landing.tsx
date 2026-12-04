"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  FileText,
  Plus,
  Shield,
  TrendingUp,
  Upload,
  Wallet,
} from "lucide-react";
import { format } from "date-fns";
import { formatCurrency } from "@/lib/finsight/processor";
import { AppScene, AppTopBar, SectionTag } from "@/components/layout/app-shell";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

interface FinSightLandingProps {
  statements: Array<{
    id: string;
    accountName?: string | null;
    accountNumberMasked?: string | null;
    periodStart?: Date | null;
    periodEnd?: Date | null;
    totalCredit: number | null;
    totalDebit: number | null;
    closingBalance: number | null;
    uploadedAt: Date;
    uploadedFilename?: string | null;
    status: string;
    _count: { transactions: number };
  }>;
}

const FEATURES = [
  {
    icon: BarChart3,
    title: "Executive dashboard",
    desc: "Health score, summary cards and the key metrics at a glance.",
  },
  {
    icon: TrendingUp,
    title: "Cash flow analysis",
    desc: "Monthly money in and out, net flow trends and transaction volume.",
  },
  {
    icon: AlertTriangle,
    title: "Smart insights",
    desc: "Patterns, anomalies, recurring transactions and concentration alerts.",
  },
  {
    icon: Shield,
    title: "Risk assessment",
    desc: "Liquidity, spending, consistency, anomaly scores and recommendations.",
  },
];

function statusTone(status: string) {
  if (status === "processed" || status === "ready")
    return "border-emerald-400/20 bg-emerald-400/10 text-emerald-300";
  if (status === "processing")
    return "border-amber-400/20 bg-amber-400/10 text-amber-300";
  return "border-white/10 bg-white/[0.04] text-white/40";
}

export function FinSightLanding({ statements }: FinSightLandingProps) {
  const latest = statements[0];
  const totalTxns = statements.reduce((s, x) => s + x._count.transactions, 0);
  const balance = latest?.closingBalance ?? 0;

  return (
    <AppScene accent="emerald">
      <AppTopBar
        backLabel="Home"
        right={
          <Link
            href="/finsight/upload"
            className="hidden items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition-colors hover:bg-emerald-400/20 sm:inline-flex"
          >
            <Plus className="size-3.5" /> Upload
          </Link>
        }
      />

      <div className="mx-auto mt-10 max-w-6xl">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <SectionTag className="border-emerald-400/20 bg-emerald-400/10 text-emerald-200">
              <Wallet className="size-3.5" /> FinSight
            </SectionTag>
            <h1 className="mt-6 font-display text-5xl font-bold leading-[0.95] tracking-tight md:text-7xl">
              Read your money
              <br />
              like a <span className="text-gradient">story.</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-white/55">
              Upload a bank statement and get the full picture: cash flow, spending
              breakdown, recurring patterns, risk scoring and plain-English explanations.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/finsight/upload"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 px-7 py-4 text-base font-bold text-black shadow-2xl shadow-emerald-500/20 transition-transform hover:scale-[1.03] active:scale-95"
              >
                <Upload className="size-4" /> Upload statement
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <a
                href="#analyses"
                className="inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/[0.05] px-7 py-4 text-base font-semibold text-white/80 backdrop-blur-xl transition-colors hover:bg-white/10 hover:text-white"
              >
                See my analyses
              </a>
            </div>
            <div className="mt-10 grid max-w-md grid-cols-3 gap-3">
              {[
                [String(statements.length), "statements"],
                [totalTxns.toLocaleString(), "transactions"],
                ["6", "screens"],
              ].map(([n, label]) => (
                <div key={label} className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
                  <p className="font-display text-2xl font-bold text-emerald-300">{n}</p>
                  <p className="mt-0.5 text-[10px] uppercase tracking-[0.15em] text-white/35">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="relative">
            <div aria-hidden className="absolute -inset-6 rounded-[3rem] bg-emerald-500/10 blur-3xl" />
            <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.055] p-6 shadow-2xl shadow-black/40 backdrop-blur-2xl md:p-8">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-white/35">
                    Latest snapshot
                  </p>
                  <p className="mt-2 font-display text-2xl font-bold">
                    {latest?.accountName || "Your statement"}
                  </p>
                </div>
                <span className="grid size-12 place-items-center rounded-full border border-emerald-300/25 bg-emerald-400/10">
                  <FileText className="size-5 text-emerald-300" />
                </span>
              </div>

              <div className="mt-7 rounded-2xl border border-white/10 bg-black/20 p-5">
                <p className="text-[10px] uppercase tracking-[0.2em] text-white/35">
                  Closing balance
                </p>
                <p className="mt-1 font-display text-4xl font-bold text-gradient">
                  {formatCurrency(balance)}
                </p>
                <div className="mt-4 flex items-center gap-2">
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                    <span className="block h-full w-2/3 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400" />
                  </span>
                  <span className="text-[10px] font-semibold text-emerald-300">health 72</span>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3">
                {[
                  ["Money in", latest ? formatCurrency(latest.totalCredit ?? 0) : "₦0", "text-emerald-300"],
                  ["Money out", latest ? formatCurrency(latest.totalDebit ?? 0) : "₦0", "text-rose-300"],
                  ["Transactions", latest ? latest._count.transactions.toLocaleString() : "0", "text-white"],
                  ["Period", latest?.periodStart ? format(latest.periodStart, "MMM yyyy") : "—", "text-white"],
                ].map(([label, value, tone]) => (
                  <div key={label} className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3.5">
                    <p className="text-[9px] uppercase tracking-[0.15em] text-white/30">{label}</p>
                    <p className={cn("mt-1 text-sm font-bold", tone)}>{value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-4 rounded-xl border border-emerald-400/15 bg-emerald-400/[0.06] px-4 py-3 text-xs text-emerald-200/80">
                {latest
                  ? `Last upload ${format(latest.uploadedAt, "d MMM yyyy")} · ${latest.status}`
                  : "Upload your first Excel statement to see this come alive."}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-24">
          <Reveal className="text-center">
            <p className="eyebrow">What you get</p>
            <h2 className="mt-4 font-display text-3xl font-bold tracking-tight md:text-5xl">
              Six screens. <span className="text-gradient">One clear picture.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-white/45">
              Deterministic calculations with AI explanations — built to make sense of the
              numbers, not just chart them.
            </p>
          </Reveal>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f, i) => {
              const Icon = f.icon;
              return (
                <Reveal key={f.title} delay={i * 0.06}>
                  <div className="group h-full rounded-3xl border border-white/[0.08] bg-white/[0.03] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-white/20 hover:bg-white/[0.055]">
                    <div className="grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-emerald-400/25 to-teal-400/10 text-emerald-300 ring-1 ring-white/10 transition-transform group-hover:scale-110">
                      <Icon className="size-5" />
                    </div>
                    <h3 className="mt-5 font-semibold">{f.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/45">{f.desc}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>

        <div id="analyses" className="mt-24 scroll-mt-28">
          <Reveal className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Your analyses</p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight md:text-4xl">
                Recent statements
              </h2>
            </div>
            <div className="flex items-center gap-3 text-xs text-white/35">
              <span>{statements.length} saved</span>
              <Link
                href="/finsight/upload"
                className="inline-flex items-center gap-1 font-bold text-emerald-300 transition-colors hover:text-emerald-200"
              >
                New analysis <ArrowUpRight className="size-3.5" />
              </Link>
            </div>
          </Reveal>

          {statements.length === 0 ? (
            <Reveal delay={0.05} className="mt-6">
              <Link
                href="/finsight/upload"
                className="group flex flex-col items-center justify-center rounded-[2rem] border border-dashed border-white/15 bg-white/[0.02] px-6 py-16 text-center transition-colors hover:border-emerald-400/35 hover:bg-emerald-400/[0.03]"
              >
                <span className="grid size-16 place-items-center rounded-2xl bg-emerald-400/10 text-emerald-300 ring-1 ring-emerald-400/20 transition-transform group-hover:scale-105">
                  <Upload className="size-6" />
                </span>
                <p className="mt-5 font-display text-xl font-bold">Upload your first statement</p>
                <p className="mt-2 max-w-sm text-sm text-white/40">
                  Drop an Excel bank statement and we&apos;ll build your dashboard in seconds.
                </p>
                <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 px-5 py-2.5 text-sm font-bold text-black">
                  Choose a file <ArrowRight className="size-4" />
                </span>
              </Link>
            </Reveal>
          ) : (
            <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {statements.map((s, i) => (
                <Reveal key={s.id} delay={i * 0.05}>
                  <Link
                    href={`/finsight/${s.id}`}
                    className="group flex h-full flex-col rounded-[2rem] border border-white/10 bg-white/[0.035] p-6 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-emerald-400/30 hover:bg-white/[0.06]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-display text-lg font-bold">
                          {s.accountName || s.uploadedFilename || "Bank statement"}
                        </p>
                        <p className="mt-0.5 text-xs text-white/35">
                          {s.periodStart && s.periodEnd
                            ? `${format(s.periodStart, "d MMM")} — ${format(s.periodEnd, "d MMM yyyy")}`
                            : `Uploaded ${format(s.uploadedAt, "d MMM yyyy")}`}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "shrink-0 rounded-full border px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.15em]",
                          statusTone(s.status)
                        )}
                      >
                        {s.status}
                      </span>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-2">
                      <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
                        <p className="text-[9px] uppercase tracking-[0.15em] text-white/30">In</p>
                        <p className="mt-1 text-sm font-bold text-emerald-300">
                          {formatCurrency(s.totalCredit ?? 0)}
                        </p>
                      </div>
                      <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-3">
                        <p className="text-[9px] uppercase tracking-[0.15em] text-white/30">Out</p>
                        <p className="mt-1 text-sm font-bold text-rose-300">
                          {formatCurrency(s.totalDebit ?? 0)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-5 text-xs text-white/35">
                      <span>{s._count.transactions.toLocaleString()} transactions</span>
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-300">
                        Open <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppScene>
  );
}
