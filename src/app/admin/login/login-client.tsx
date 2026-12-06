"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock } from "lucide-react";
import { APP_NAME } from "@/lib/brand";
import { AppScene } from "@/components/layout/app-shell";

export default function AdminLogin() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "Login failed");
        setLoading(false);
        return;
      }
      toast.success("Welcome back!");
      router.push(searchParams.get("next") ?? "/admin");
      router.refresh();
    } catch {
      toast.error("Network error");
      setLoading(false);
    }
  };

  return (
    <AppScene accent="emerald" className="grid place-items-center px-4">
      <div className="w-full max-w-sm">
        <Link
          href="/"
          className="mb-8 flex items-center justify-center gap-2 font-display text-sm font-bold tracking-tight text-white/60 transition-colors hover:text-white"
        >
          <span className="text-emerald-300">✦</span> {APP_NAME}
        </Link>
        <form
          onSubmit={submit}
          className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/[0.055] p-8 shadow-2xl shadow-black/40 backdrop-blur-2xl"
        >
          <div
            aria-hidden
            className="pointer-events-none absolute -right-16 -top-20 size-48 rounded-full bg-emerald-400/20 blur-3xl"
          />
          <div className="relative">
            <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-fuchsia-500/25">
              <Lock className="size-6" />
            </div>
            <p className="mt-6 text-center text-[11px] font-semibold uppercase tracking-[0.24em] text-emerald-200/70">
              Restricted access
            </p>
            <h1 className="mt-2 text-center font-display text-2xl font-bold">Admin Login</h1>
            <p className="mt-2 text-center text-sm text-white/45">
              Enter the admin password to view submissions.
            </p>
            <div className="mt-6 space-y-2">
              <Label htmlFor="password" className="text-white/60">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoFocus
                className="h-12 border-white/10 bg-white/[0.04]"
              />
            </div>
            <Button
              type="submit"
              disabled={loading || !password}
              className="mt-5 h-12 w-full bg-gradient-to-r from-violet-500 to-fuchsia-500 font-bold text-white hover:from-violet-400 hover:to-fuchsia-400"
            >
              {loading ? "Checking..." : "Log in"}
            </Button>
            <Link
              href="/"
              className="mt-4 block text-center text-sm text-white/40 transition-colors hover:text-white"
            >
              ← Back to site
            </Link>
            <p className="mt-6 text-center text-xs text-white/30">
              Built by <span className="font-semibold text-white/50">Alite</span>
            </p>
          </div>
        </form>
      </div>
    </AppScene>
  );
}
