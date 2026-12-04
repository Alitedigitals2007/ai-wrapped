"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle,
  FileCheck,
  FileSpreadsheet,
  Loader2,
  Lock,
  Shield,
  Sparkles,
  Upload,
  XCircle,
} from "lucide-react";
import { AppScene, AppTopBar } from "@/components/layout/app-shell";
import { cn } from "@/lib/utils";

const STEPS = [
  { key: "reading", label: "Reading workbook", icon: "📄" },
  { key: "detecting", label: "Detecting transaction sheets", icon: "🔍" },
  { key: "cleaning", label: "Cleaning transactions", icon: "🧹" },
  { key: "categorizing", label: "Categorizing transactions", icon: "🏷️" },
  { key: "patterns", label: "Detecting patterns", icon: "📊" },
  { key: "risk", label: "Calculating risk", icon: "⚖️" },
  { key: "report", label: "Generating report", icon: "📋" },
];

export function UploadForm() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setFile(e.dataTransfer.files[0]);
      setError(null);
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const validateFile = (f: File): string | null => {
    const allowedTypes = [
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
    ];
    if (!allowedTypes.includes(f.type)) return "Please upload .xlsx or .xls files only.";
    if (f.size > 10 * 1024 * 1024) return "File too large. Maximum size is 10MB.";
    return null;
  };

  const simulateProgress = async () => {
    for (let i = 0; i < STEPS.length; i++) {
      setCurrentStep(i);
      await new Promise((r) => setTimeout(r, 800 + Math.random() * 1200));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return setError("Please select a file first.");

    const validationError = validateFile(file);
    if (validationError) return setError(validationError);

    setUploading(true);
    setError(null);
    setCurrentStep(0);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const progressPromise = simulateProgress();

      const res = await fetch("/api/finsight/upload", {
        method: "POST",
        body: formData,
      });

      await progressPromise;
      setCurrentStep(STEPS.length);

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Upload failed");
      }

      setTimeout(() => {
        router.push(`/finsight/${data.statementId}`);
        router.refresh();
      }, 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setUploading(false);
      setCurrentStep(0);
    }
  };

  const reset = () => {
    setFile(null);
    setUploading(false);
    setCurrentStep(0);
    setError(null);
  };

  return (
    <AppScene accent="emerald">
      <AppTopBar backHref="/finsight" backLabel="FinSight" />

      <div className="mx-auto mt-10 max-w-5xl">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-1.5 text-xs font-semibold text-emerald-200">
            <FileSpreadsheet className="size-3.5" /> New analysis
          </span>
          <h1 className="mt-5 font-display text-4xl font-bold leading-[0.98] tracking-tight md:text-6xl">
            Drop the statement.
            <br />
            <span className="text-gradient">Get the story.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-white/50 md:text-base">
            Upload an Excel bank statement and we&apos;ll turn it into cash flow, spending,
            insights and a risk score in about a minute.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={cn(
                "relative overflow-hidden rounded-[2rem] border-2 border-dashed p-8 text-center transition-all md:p-12",
                dragActive
                  ? "border-emerald-400/70 bg-emerald-400/10"
                  : "border-white/15 bg-white/[0.025] hover:border-emerald-400/40 hover:bg-emerald-400/[0.03]"
              )}
            >
              <input
                type="file"
                id="statement-file"
                accept=".xlsx,.xls"
                onChange={handleFileChange}
                className="absolute inset-0 z-10 cursor-pointer opacity-0"
                disabled={uploading}
              />
              <label htmlFor="statement-file" className="relative cursor-pointer">
                <motion.div
                  initial={{ scale: 0.9 }}
                  animate={{ scale: 1 }}
                  className="mx-auto grid size-20 place-items-center rounded-3xl border border-emerald-400/20 bg-gradient-to-br from-emerald-400/20 to-teal-400/[0.06]"
                >
                  <Upload className="size-9 text-emerald-300" />
                </motion.div>
                <p className="mt-5 text-lg font-semibold">Drop your Excel file here</p>
                <p className="mt-1.5 text-sm text-white/40">or click to browse</p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-white/30">
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">
                    .xlsx / .xls
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">
                    up to 10MB
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5">
                    bank statements
                  </span>
                </div>

                <AnimatePresence>
                  {file && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="relative z-20 mt-6 rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.07] p-3 text-left"
                    >
                      <div className="flex items-center gap-3 text-sm">
                        <FileCheck className="size-5 shrink-0 text-emerald-300" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium">{file.name}</p>
                          <p className="text-xs text-white/35">
                            {(file.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            reset();
                          }}
                          className="relative z-30 text-white/35 transition-colors hover:text-rose-300"
                          aria-label="Remove file"
                        >
                          <XCircle className="size-5" />
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </label>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-3 rounded-2xl border border-rose-400/25 bg-rose-500/10 p-4 text-sm text-rose-200"
              >
                <AlertCircle className="size-5 shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}

            <AnimatePresence mode="wait">
              {!uploading && file && (
                <motion.button
                  key="submit"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  type="submit"
                  className="flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 text-base font-bold text-black shadow-xl shadow-emerald-500/20 transition-transform hover:scale-[1.01] active:scale-[0.99]"
                >
                  <Sparkles className="size-5" /> Analyze statement
                  <ArrowRight className="size-4" />
                </motion.button>
              )}

              {uploading && (
                <motion.div
                  key="progress"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-4"
                >
                  <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                    <div className="mb-3 flex items-center justify-between">
                      <span className="text-sm font-semibold">Analyzing your statement…</span>
                      <Loader2 className="size-4 animate-spin text-emerald-300" />
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-white/10">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${((currentStep + 1) / STEPS.length) * 100}%` }}
                        transition={{ duration: 0.5, ease: "easeOut" }}
                        className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-400 shadow-[0_0_18px_rgba(52,211,153,0.5)]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    {STEPS.map((step, i) => (
                      <motion.div
                        key={step.key}
                        initial={{ opacity: 0, x: -16 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.04 }}
                        className={cn(
                          "flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors",
                          i < currentStep
                            ? "bg-emerald-400/10 text-emerald-300"
                            : i === currentStep
                              ? "bg-white/[0.05] text-white"
                              : "text-white/25"
                        )}
                      >
                        <span className="text-lg">{step.icon}</span>
                        <span className="flex-1">{step.label}</span>
                        {i < currentStep && <CheckCircle className="size-4 shrink-0 text-emerald-400" />}
                        {i === currentStep && (
                          <Loader2 className="size-4 shrink-0 animate-spin text-emerald-300" />
                        )}
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <p className="text-center text-[10px] uppercase tracking-[0.15em] text-white/25">
              Processed securely · never shared · no account needed
            </p>
          </form>

          <aside className="space-y-4">
            <div className="rounded-[2rem] border border-white/10 bg-white/[0.035] p-6 backdrop-blur-xl">
              <p className="eyebrow">What happens next</p>
              <div className="mt-5 space-y-4">
                {[
                  ["01", "Transactions extracted", "We read the sheets and normalize every row."],
                  ["02", "Patterns detected", "Recurring items, anomalies and concentration."],
                  ["03", "Risk scored", "Liquidity, spending, consistency and more."],
                  ["04", "Story written", "Plain-English insights you can act on."],
                ].map(([n, title, desc]) => (
                  <div key={n} className="flex gap-3">
                    <span className="font-display text-xs font-bold text-emerald-300/70">{n}</span>
                    <div>
                      <p className="text-sm font-semibold">{title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-white/35">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[2rem] border border-emerald-400/15 bg-emerald-400/[0.04] p-6">
              <div className="flex items-center gap-2 text-emerald-300">
                <Lock className="size-4" />
                <p className="text-xs font-bold uppercase tracking-[0.18em]">Private by design</p>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-white/45">
                Your statement is processed on our server for this analysis only. We never
                sell or share your financial data.
              </p>
              <div className="mt-4 flex items-center gap-2 text-[10px] uppercase tracking-[0.15em] text-emerald-200/60">
                <Shield className="size-3.5" /> Encrypted in transit
              </div>
            </div>
          </aside>
        </div>
      </div>
    </AppScene>
  );
}
