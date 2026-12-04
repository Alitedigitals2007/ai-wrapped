"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Download, Plus, FileText, BarChart3, TrendingUp, AlertTriangle, Shield, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/finsight/processor";

interface StatementNavProps {
  statement: {
    id: string;
    accountName?: string | null;
    accountNumberMasked?: string | null;
    periodStart?: Date | null;
    periodEnd?: Date | null;
    totalCredit: number | null;
    totalDebit: number | null;
    closingBalance: number | null;
    uploadedAt: Date;
  };
}

const NAV_ITEMS = [
  { href: "", label: "Executive", icon: FileText },
  { href: "cashflow", label: "Cash Flow", icon: BarChart3 },
  { href: "spending", label: "Spending", icon: TrendingUp },
  { href: "insights", label: "Insights", icon: AlertTriangle },
  { href: "risk", label: "Risk", icon: Shield },
];

export function StatementNav({ statement }: StatementNavProps) {
  const pathname = usePathname();
  const totalIn = statement.totalCredit ?? 0;
  const totalOut = statement.totalDebit ?? 0;
  const balance = statement.closingBalance ?? 0;

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-black/60 backdrop-blur-2xl">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex h-16 items-center justify-between gap-4">
          <div className="flex shrink-0 items-center gap-4">
            <Link
              href="/finsight/upload"
              className="group flex items-center gap-2 text-sm font-medium text-white/50 transition-colors hover:text-white"
            >
              <span className="grid size-7 place-items-center rounded-full border border-white/10 bg-white/[0.04] transition-colors group-hover:bg-white/10">
                <ArrowLeft className="size-3.5" />
              </span>
              FinSight
            </Link>
          </div>

          <nav className="hidden md:flex items-center gap-1" aria-label="Statement sections">
            {NAV_ITEMS.map((item) => {
              const href = `/finsight/${statement.id}${item.href ? `/${item.href}` : ""}`;
              const isActive = pathname === href || (item.href && pathname.startsWith(href + "/"));
              return (
                <Link
                  key={item.label}
                  href={href}
                  className={cn(
                    "flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition-all",
                    isActive
                      ? "bg-emerald-400/15 text-emerald-300"
                      : "text-white/45 hover:bg-white/[0.05] hover:text-white"
                  )}
                  aria-current={isActive ? "page" : undefined}
                >
                  <item.icon className="size-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden items-center gap-4 text-sm font-medium sm:flex">
              <span className="text-white/35">In</span>
              <span className="font-semibold text-emerald-300">{formatCurrency(totalIn)}</span>
              <span className="text-white/35">Out</span>
              <span className="font-semibold text-rose-300">{formatCurrency(totalOut)}</span>
              <span className="text-white/35">Balance</span>
              <span className={cn("font-semibold", balance >= 0 ? "text-emerald-300" : "text-rose-300")}>
                {formatCurrency(balance)}
              </span>
            </div>
            <Link
              href="/finsight/upload"
              className="hidden rounded-full border border-emerald-400/25 bg-emerald-400/10 px-4 py-2 text-sm font-semibold text-emerald-200 transition-colors hover:bg-emerald-400/20 sm:inline-flex"
            >
              <Plus className="mr-1.5 size-4" /> New Analysis
            </Link>
          </div>
        </div>

        <div className="h-px bg-white/10 md:hidden" />

        <nav className="md:hidden overflow-x-auto pb-3 -mx-4 px-4" aria-label="Statement sections mobile">
          <div className="flex gap-2 min-w-max">
            {NAV_ITEMS.map((item) => {
              const href = `/finsight/${statement.id}${item.href ? `/${item.href}` : ""}`;
              const isActive = pathname === href || (item.href && pathname.startsWith(href + "/"));
              return (
                <Link
                  key={item.label}
                  href={href}
                  className={cn(
                    "flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium whitespace-nowrap transition-all",
                    isActive
                      ? "bg-emerald-400/15 text-emerald-300"
                      : "text-white/45 hover:bg-white/[0.05] hover:text-white"
                  )}
                >
                  <item.icon className="size-4" />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </header>
  );
}