"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { TEMPLATE_QUESTIONS, buildQuestions } from "@/lib/quiz/types";
import { QUIZ_PACKS } from "@/lib/quiz/packs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AppScene, AppTopBar } from "@/components/layout/app-shell";
import { Reveal, Stagger, StaggerItem } from "@/components/motion/reveal";
import { ArrowRight, Check, Plus, Sparkles, Trash2, Wand2 } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";

const EMPTY_QUESTION = { text: "", options: ["", "", "", ""], correctIndex: 0 };

type Draft = { text: string; options: string[]; correctIndex: number };

function QuestionEditor({
  index,
  draft,
  onChange,
  onRemove,
}: {
  index: number;
  draft: Draft;
  onChange: (d: Draft) => void;
  onRemove: () => void;
}) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.035] p-5 backdrop-blur-xl transition-colors hover:border-white/15 md:p-6">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-white/40">
          <span className="text-amber-300">{String(index + 1).padStart(2, "0")}</span>
          Question
        </span>
        <button
          onClick={onRemove}
          className="grid size-8 place-items-center rounded-full border border-white/10 text-white/35 transition-colors hover:border-rose-400/30 hover:bg-rose-500/10 hover:text-rose-300"
          aria-label="Remove question"
        >
          <Trash2 className="size-4" />
        </button>
      </div>

      <div className="mt-4">
        <Label htmlFor={`q${index}-text`} className="text-xs uppercase tracking-[0.16em] text-white/40">
          Your question
        </Label>
        <Input
          id={`q${index}-text`}
          value={draft.text}
          maxLength={120}
          placeholder="e.g. What would I order at a restaurant?"
          onChange={(e) => onChange({ ...draft, text: e.target.value })}
          className="mt-2 h-12 rounded-xl border-white/10 bg-white/[0.05] text-white placeholder:text-white/20 focus-visible:border-amber-400/50 focus-visible:ring-amber-400/20"
        />
      </div>

      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {draft.options.map((opt, oi) => {
          const active = draft.correctIndex === oi;
          return (
            <div key={oi} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onChange({ ...draft, correctIndex: oi })}
                title="Mark as the correct answer"
                className={cn(
                  "grid size-9 shrink-0 place-items-center rounded-xl border text-sm font-bold transition-all",
                  active
                    ? "border-transparent bg-gradient-to-br from-amber-400 to-rose-400 text-black"
                    : "border-white/10 bg-white/[0.04] text-white/40 hover:border-white/25 hover:text-white"
                )}
              >
                {String.fromCharCode(65 + oi)}
              </button>
              <Input
                value={opt}
                maxLength={60}
                placeholder={`Option ${String.fromCharCode(65 + oi)}`}
                onChange={(e) => {
                  const options = [...draft.options];
                  options[oi] = e.target.value;
                  onChange({ ...draft, options });
                }}
                className={cn(
                  "h-10 rounded-xl border-white/10 bg-white/[0.04] text-white placeholder:text-white/20",
                  active && "border-amber-400/30 bg-amber-400/[0.06]"
                )}
              />
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-[10px] text-white/30">
        Tap the letter of the option that is <span className="font-semibold text-white/55">true about you</span>.
      </p>
    </div>
  );
}

export default function QuizCreatorClient() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [title, setTitle] = useState("");
  const [drafts, setDrafts] = useState<Draft[]>(() =>
    TEMPLATE_QUESTIONS.map((t) => ({ ...t, correctIndex: 0 }))
  );
  const [activePack, setActivePack] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const validCount = useMemo(
    () => drafts.filter((d) => d.text.trim() && d.options.filter((o) => o.trim()).length >= 2).length,
    [drafts]
  );

  const update = (i: number, d: Draft) => {
    setActivePack(null);
    setDrafts((list) => list.map((x, xi) => (xi === i ? d : x)));
  };

  const remove = (i: number) => {
    setActivePack(null);
    setDrafts((list) => list.filter((_, xi) => xi !== i));
  };

  const add = () => {
    setActivePack(null);
    setDrafts((list) => [...list, { ...EMPTY_QUESTION, options: [...EMPTY_QUESTION.options] }]);
  };

  const create = async () => {
    const trimmed = name.trim();
    if (!trimmed) return toast.error("Enter your name so friends know who they're guessing.");
    if (validCount === 0) return toast.error("Fill in at least one complete question.");
    setSubmitting(true);
    try {
      const res = await fetch("/api/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          creatorName: trimmed,
          title: title.trim(),
          questions: buildQuestions(drafts),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Something went wrong. Try again.");
        setSubmitting(false);
        return;
      }
      toast.success("Quiz created! Share the code with your friends.");
      router.push(data.url);
    } catch {
      toast.error("Network error — check your connection and try again.");
      setSubmitting(false);
    }
  };

  return (
    <AppScene accent="amber">
      <AppTopBar
        backLabel="Home"
        right={
          <Link
            href="/quiz/pack"
            className="hidden items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-white/55 transition-colors hover:bg-white/10 hover:text-white sm:inline-flex"
          >
            Quiz packs <ArrowRight className="size-3.5" />
          </Link>
        }
      />

      <div className="mx-auto mt-10 max-w-4xl">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-white/[0.035] p-7 text-center backdrop-blur-2xl md:p-12">
            <div aria-hidden className="absolute -left-20 -top-24 size-72 rounded-full bg-amber-500/25 blur-[100px]" />
            <div aria-hidden className="absolute -bottom-24 -right-20 size-72 rounded-full bg-rose-500/20 blur-[100px]" />
            <span className="relative inline-flex items-center gap-2 rounded-full border border-amber-400/20 bg-amber-400/10 px-4 py-1.5 text-xs font-semibold text-amber-200">
              👀 Friends quiz
            </span>
            <h1 className="relative mt-5 font-display text-5xl font-bold leading-[0.95] tracking-tight md:text-7xl">
              Who knows me
              <br />
              <span className="text-gradient-warm">best?</span>
            </h1>
            <p className="relative mx-auto mt-5 max-w-lg text-sm leading-relaxed text-white/50 md:text-base">
              Write questions about you, mark the true answers, then send the code to your
              friends. Highest score wins the crown. 👑
            </p>
            <div className="relative mx-auto mt-8 flex max-w-md flex-wrap items-center justify-center gap-2 text-xs text-white/40">
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">
                ⚡ 2 minutes
              </span>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">
                🔗 Share by code
              </span>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">
                👑 Live leaderboard
              </span>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.05} className="mt-4">
          <Link
            href="/quiz/pack"
            className="group flex items-center justify-between gap-4 rounded-3xl border border-white/10 bg-gradient-to-r from-amber-500/10 via-orange-500/[0.06] to-rose-500/10 px-5 py-4 backdrop-blur-xl transition-colors hover:border-amber-400/30"
          >
            <div className="flex items-center gap-3">
              <span className="grid size-11 place-items-center rounded-2xl bg-amber-400/15 text-2xl ring-1 ring-amber-400/20">
                🧩
              </span>
              <div>
                <div className="text-sm font-semibold">Don&apos;t feel like typing?</div>
                <div className="text-xs text-white/40">
                  Play a ready-made pack — Couple, Best Friend, Family and more.
                </div>
              </div>
            </div>
            <span className="hidden shrink-0 items-center gap-1 text-xs font-bold text-amber-300 sm:inline-flex">
              Play a pack <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </Link>
        </Reveal>

        <Reveal delay={0.08} className="mt-8">
          <div className="mb-3 flex items-center gap-2">
            <Wand2 className="size-4 text-amber-300" />
            <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-white/40">
              Start from a pack
            </span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
            <button
              onClick={() => {
                setActivePack(null);
                setDrafts(TEMPLATE_QUESTIONS.map((t) => ({ ...t, correctIndex: 0 })));
              }}
              className={cn(
                "rounded-2xl border p-4 text-left transition-all",
                activePack === null
                  ? "border-amber-400/50 bg-amber-400/10 ring-2 ring-amber-400/20"
                  : "border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.05]"
              )}
            >
              <div className="text-2xl">🧑</div>
              <div className="mt-2 text-sm font-semibold">Me &amp; My Quiz</div>
              <div className="mt-1 text-[11px] text-white/35">Generic starter</div>
            </button>
            {QUIZ_PACKS.map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  setActivePack(p.id);
                  setDrafts(p.questions.map((t) => ({ ...t, correctIndex: 0 })));
                }}
                className={cn(
                  "rounded-2xl border p-4 text-left transition-all",
                  activePack === p.id
                    ? "border-amber-400/50 bg-amber-400/10 ring-2 ring-amber-400/20"
                    : "border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.05]"
                )}
              >
                <div className="text-2xl">{p.emoji}</div>
                <div className="mt-2 text-sm font-semibold leading-tight">{p.title}</div>
                <div className="mt-1 line-clamp-2 text-[11px] text-white/35">{p.description}</div>
              </button>
            ))}
          </div>
        </Reveal>

        <Reveal delay={0.05} className="mt-8">
          <div className="grid gap-4 rounded-3xl border border-white/10 bg-white/[0.035] p-5 backdrop-blur-xl sm:grid-cols-2 md:p-6">
            <div>
              <Label htmlFor="cname" className="text-xs uppercase tracking-[0.16em] text-white/40">
                Your name
              </Label>
              <Input
                id="cname"
                value={name}
                maxLength={40}
                placeholder="e.g. Alite"
                onChange={(e) => setName(e.target.value)}
                className="mt-2 h-12 rounded-xl border-white/10 bg-white/[0.05] text-white placeholder:text-white/20 focus-visible:border-amber-400/50 focus-visible:ring-amber-400/20"
              />
            </div>
            <div>
              <Label htmlFor="ctitle" className="text-xs uppercase tracking-[0.16em] text-white/40">
                Quiz title <span className="normal-case tracking-normal text-white/25">(optional)</span>
              </Label>
              <Input
                id="ctitle"
                value={title}
                maxLength={60}
                placeholder="e.g. Do you actually know me?"
                onChange={(e) => setTitle(e.target.value)}
                className="mt-2 h-12 rounded-xl border-white/10 bg-white/[0.05] text-white placeholder:text-white/20 focus-visible:border-amber-400/50 focus-visible:ring-amber-400/20"
              />
            </div>
          </div>
        </Reveal>

        <Stagger className="mt-8 space-y-4" stagger={0.05} delay={0.05}>
          {drafts.map((d, i) => (
            <StaggerItem key={`q-${i}`}>
              <QuestionEditor
                index={i}
                draft={d}
                onChange={(next) => update(i, next)}
                onRemove={() => remove(i)}
              />
            </StaggerItem>
          ))}
        </Stagger>

        <button
          onClick={add}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-3xl border border-dashed border-white/15 bg-white/[0.02] py-5 text-sm font-semibold text-white/45 transition-colors hover:border-amber-400/40 hover:bg-amber-400/[0.04] hover:text-amber-200"
        >
          <Plus className="size-4" /> Add a question
          <span className="text-white/25">({validCount} ready)</span>
        </button>

        <div className="sticky bottom-4 z-20 mt-8">
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-black/60 p-3 shadow-2xl shadow-black/50 backdrop-blur-2xl sm:flex-row">
            <div className="flex items-center gap-2 px-2 text-xs text-white/40">
              <span className="grid size-8 place-items-center rounded-full bg-amber-400/15 text-amber-300">
                <Check className="size-4" />
              </span>
              <span>
                <strong className="text-white/80">{validCount}</strong> ready question
                {validCount === 1 ? "" : "s"}
              </span>
            </div>
            <Button
              onClick={create}
              disabled={submitting || validCount === 0}
              className="h-12 w-full rounded-xl bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 text-sm font-bold text-black hover:from-amber-300 hover:via-orange-300 hover:to-rose-300 disabled:opacity-40 sm:ml-auto sm:w-auto sm:min-w-64"
            >
              <Sparkles className="mr-2 size-4" /> Create my quiz &amp; get the code
            </Button>
          </div>
        </div>
      </div>
    </AppScene>
  );
}
