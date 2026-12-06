import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { APP_NAME } from "@/lib/brand";
import { cn } from "@/lib/utils";

type Accent = "teal" | "amber" | "sky" | "orange" | "emerald" | "rose";

const ACCENTS: Record<Accent, { one: string; two: string; line: string }> = {
  teal: { one: "bg-violet-500/25", two: "bg-fuchsia-500/20", line: "from-violet-400 to-fuchsia-400" },
  amber: { one: "bg-amber-500/25", two: "bg-rose-500/20", line: "from-amber-400 to-rose-400" },
  sky: { one: "bg-sky-500/25", two: "bg-violet-500/20", line: "from-sky-400 to-violet-400" },
  orange: { one: "bg-orange-500/25", two: "bg-pink-500/20", line: "from-orange-400 to-pink-400" },
  emerald: { one: "bg-emerald-500/25", two: "bg-teal-500/20", line: "from-emerald-400 to-teal-400" },
  rose: { one: "bg-rose-500/25", two: "bg-orange-500/20", line: "from-rose-400 to-orange-400" },
};

export function AppScene({
  children,
  accent = "teal",
  className,
}: {
  children: ReactNode;
  accent?: Accent;
  className?: string;
}) {
  const a = ACCENTS[accent];
  return (
    <main
      className={cn(
        "relative flex-1 min-h-screen overflow-hidden px-4 pt-24 pb-24",
        className
      )}
    >
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div
          className={cn(
            "absolute -top-40 left-1/2 -translate-x-1/2 h-[34rem] w-[34rem] rounded-full blur-[150px] animate-pulse-glow",
            a.one
          )}
        />
        <div
          className={cn(
            "absolute -bottom-48 -right-32 h-[30rem] w-[30rem] rounded-full blur-[150px]",
            a.two
          )}
        />
        <div className="absolute inset-0 bg-grid opacity-60" />
      </div>
      {children}
    </main>
  );
}

export function AppTopBar({
  backHref = "/",
  backLabel = "Home",
  right,
  className,
}: {
  backHref?: string;
  backLabel?: string;
  right?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto flex max-w-6xl items-center justify-between gap-4", className)}>
      <Link
        href={backHref}
        className="group inline-flex items-center gap-2.5 text-sm font-medium text-white/50 transition-colors hover:text-white"
      >
        <span className="grid size-9 place-items-center rounded-full border border-white/10 bg-white/[0.04] transition-all group-hover:border-white/25 group-hover:bg-white/10">
          <ArrowLeft className="size-4" />
        </span>
        {backLabel}
      </Link>
      <Link
        href="/"
        className="font-display text-sm font-bold tracking-tight text-white/70 transition-colors hover:text-white"
      >
        <span className="mr-1.5 text-fuchsia-300">✦</span>
        {APP_NAME}
      </Link>
      <div className="flex min-w-9 items-center justify-end">{right}</div>
    </div>
  );
}

export function PageHeading({
  eyebrow,
  title,
  subtitle,
  align = "center",
  className,
  children,
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  align?: "center" | "left";
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cn(align === "center" ? "text-center" : "text-left", className)}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h1 className="mt-4 font-display text-4xl font-bold leading-[1.05] tracking-tight md:text-6xl">
        {title}
      </h1>
      {subtitle && (
        <p
          className={cn(
            "mt-4 text-sm leading-relaxed text-white/55 md:text-base",
            align === "center" ? "mx-auto max-w-xl" : "max-w-2xl"
          )}
        >
          {subtitle}
        </p>
      )}
      {children}
    </div>
  );
}

export function SectionTag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-4 py-1.5 text-xs font-semibold text-white/65 backdrop-blur-xl",
        className
      )}
    >
      {children}
    </span>
  );
}

export function GradientRule() {
  return (
    <div
      aria-hidden
      className="h-px w-full bg-gradient-to-r from-transparent via-white/15 to-transparent"
    />
  );
}
