"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AI_OPTIONS, AI_EMOJI, engineEmoji, engineLabel } from "@/lib/analysis/prompt";
import { Search, Download, Eye, Trash2, LogOut, Loader2, Inbox, Key, Save, RotateCcw, CheckCircle, AlertCircle, Edit, X, ExternalLink } from "lucide-react";
import { cn } from "@/lib/utils";

type Tab = "wraps" | "tests" | "quizzes" | "ai-keys" | "music-tracks";

interface WrapRow {
  id: string;
  username: string;
  aiUsed: string;
  createdAt: string;
  overallScore: number;
  personalityType: string;
}

interface TestRow {
  id: string;
  name: string;
  createdAt: string;
  code: string | null;
  engine: string | null;
  label: string;
  archetype: string;
  overallScore: number;
}

interface QuizRow {
  id: string;
  creatorName: string;
  title: string;
  code: string;
  createdAt: string;
  questionCount: number;
  attempts: number;
}

function fmtDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function ScoreBadge({ score }: { score: number }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums",
        score >= 75
          ? "bg-emerald-500/15 text-emerald-300"
          : score >= 55
            ? "bg-amber-500/15 text-amber-300"
            : "bg-white/10 text-white/55"
      )}
    >
      {score}
    </span>
  );
}

export default function AdminDashboard() {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("wraps");
  const [rows, setRows] = useState<WrapRow[]>([]);
  const [testRows, setTestRows] = useState<TestRow[]>([]);
  const [quizRows, setQuizRows] = useState<QuizRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [ai, setAi] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sort, setSort] = useState("newest");
  const [toDelete, setToDelete] = useState<WrapRow | TestRow | QuizRow | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [aiKeys, setAiKeys] = useState<{ id: string; provider: string; label: string | null; isActive: boolean; createdAt: string; updatedAt: string }[]>([]);
  const [aiKeysLoading, setAiKeysLoading] = useState(false);
  const [aiKeysError, setAiKeysError] = useState<string | null>(null);
  const [aiKeyTesting, setAiKeyTesting] = useState<string | null>(null);
  const [deleteKeyId, setDeleteKeyId] = useState<string | null>(null);
  const [addKeyOpen, setAddKeyOpen] = useState(false);
  const [newKeyProvider, setNewKeyProvider] = useState("openai");
  const [newKeyValue, setNewKeyValue] = useState("");
  const [newKeyLabel, setNewKeyLabel] = useState("");
  const [addKeyError, setAddKeyError] = useState<string | null>(null);
  const [addKeyLoading, setAddKeyLoading] = useState(false);

  const [musicTracks, setMusicTracks] = useState<Record<string, string[]>>({});
  const [musicTracksLoading, setMusicTracksLoading] = useState(false);
  const [musicTracksError, setMusicTracksError] = useState<string | null>(null);
  const [editTrackArtist, setEditTrackArtist] = useState<string | null>(null);
  const [editTrackUrls, setEditTrackUrls] = useState<string[]>([]);
  const [saveTrackLoading, setSaveTrackLoading] = useState<string | null>(null);

  const deleteKeyDisplayName =
    aiKeys.find((k) => k.id === deleteKeyId)?.label?.trim() ||
    aiKeys.find((k) => k.id === deleteKeyId)?.provider ||
    "key";


  useEffect(() => {
    let cancelled = false;
    const run = async () => {
      setLoading(true);
      setError(null);
      try {
        if (tab === "wraps") {
          const params = new URLSearchParams();
          if (search) params.set("search", search);
          if (ai !== "all") params.set("ai", ai);
          if (from) params.set("from", from);
          if (to) params.set("to", to);
          if (sort !== "newest") params.set("sort", sort);
          const res = await fetch(`/api/submissions?${params.toString()}`);
          if (res.status === 401) {
            router.push("/admin/login");
            return;
          }
          const data = await res.json();
          if (!res.ok) throw new Error(data.error ?? "Failed to load");
          if (!cancelled) setRows(data.rows ?? []);
        } else if (tab === "tests") {
          const params = new URLSearchParams();
          if (search) params.set("search", search);
          if (from) params.set("from", from);
          if (to) params.set("to", to);
          if (sort !== "newest") params.set("sort", sort);
          const res = await fetch(`/api/assessments?${params.toString()}`);
          if (res.status === 401) {
            router.push("/admin/login");
            return;
          }
          const data = await res.json();
          if (!res.ok) throw new Error(data.error ?? "Failed to load");
          if (!cancelled) setTestRows(data.rows ?? []);
        } else {
          const params = new URLSearchParams();
          if (search) params.set("search", search);
          const res = await fetch(`/api/quiz?${params.toString()}`);
          if (res.status === 401) {
            router.push("/admin/login");
            return;
          }
          const data = await res.json();
          if (!res.ok) throw new Error(data.error ?? "Failed to load");
          if (!cancelled) setQuizRows(data.rows ?? []);
        }
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Failed to load data");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [tab, search, ai, from, to, sort, router]);

  useEffect(() => {
    if (tab !== "ai-keys") return;
    let cancelled = false;
    const run = async () => {
      setAiKeysLoading(true);
      setAiKeysError(null);
      try {
        const res = await fetch("/api/admin/ai-keys");
        if (res.status === 401) {
          router.push("/admin/login");
          return;
        }
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to load keys");
        if (!cancelled) setAiKeys(data.keys ?? []);
      } catch (err) {
        if (!cancelled) setAiKeysError(err instanceof Error ? err.message : "Failed to load keys");
      } finally {
        if (!cancelled) setAiKeysLoading(false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [tab, router]);

  useEffect(() => {
    if (tab !== "music-tracks") return;
    let cancelled = false;
    const run = async () => {
      setMusicTracksLoading(true);
      setMusicTracksError(null);
      try {
        const res = await fetch("/api/admin/music-tracks");
        if (res.status === 401) {
          router.push("/admin/login");
          return;
        }
        const data = await res.json();
        if (!res.ok) throw new Error(data.error ?? "Failed to load music tracks");
        if (!cancelled) setMusicTracks(data.tracks ?? {});
      } catch (err) {
        if (!cancelled) setMusicTracksError(err instanceof Error ? err.message : "Failed to load music tracks");
      } finally {
        if (!cancelled) setMusicTracksLoading(false);
      }
    };
    run();
    return () => {
      cancelled = true;
    };
  }, [tab, router]);

  const saveMusicTracks = async (artist: string, urls: string[]) => {
    setSaveTrackLoading(artist);
    try {
      const res = await fetch("/api/admin/music-tracks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ artist, urls }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to save music tracks");
      toast.success(`Saved ${artist} tracks`);
      setMusicTracks((prev) => ({ ...prev, [artist]: urls.filter((u) => u.trim()) }));
      setEditTrackArtist(null);
      setEditTrackUrls([]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save tracks");
    } finally {
      setSaveTrackLoading(null);
    }
  };

  const testKey = async (id: string, name: string) => {
    setAiKeyTesting(id);
    try {
      const res = await fetch(`/api/admin/ai-keys/${id}/test`, { method: "POST" });
      const data = await res.json();
      if (data.success) {
        toast.success(`${name} connection successful!`);
      } else {
        toast.error(data.error ?? `Failed to test ${name}`);
      }
    } catch {
      toast.error("Failed to test connection");
    } finally {
      setAiKeyTesting(null);
    }
  };

  const confirmDeleteKey = async () => {
    if (!deleteKeyId) return;
    const key = aiKeys.find((k) => k.id === deleteKeyId);
    const name = key?.label?.trim() || key?.provider || "key";
    try {
      const res = await fetch(`/api/admin/ai-keys/${deleteKeyId}`, { method: "DELETE" });
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (!res.ok) throw new Error("Delete failed");
      toast.success(`Deleted ${name} API key`);
      setAiKeys((prev) => prev.filter((k) => k.id !== deleteKeyId));
      setDeleteKeyId(null);
    } catch {
      toast.error("Could not delete key");
    }
  };

  const handleAddKey = async () => {
    if (!newKeyProvider || !newKeyValue.trim()) {
      setAddKeyError("Provider and key are required");
      return;
    }
    setAddKeyLoading(true);
    setAddKeyError(null);
    try {
      const label = newKeyLabel.trim();
      const res = await fetch("/api/admin/ai-keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: newKeyProvider,
          key: newKeyValue.trim(),
          label: label || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to save key");
      toast.success(`Saved ${label || newKeyProvider} API key`);
      setAddKeyOpen(false);
      setNewKeyValue("");
      setNewKeyLabel("");
      setAiKeys((prev) => [...prev, data]);
    } catch (err) {
      setAddKeyError(err instanceof Error ? err.message : "Failed to save key");
    } finally {
      setAddKeyLoading(false);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      const kind = tab;
      let res: Response;
      if (kind === "quizzes") {
        res = await fetch(`/api/quiz/${"code" in toDelete ? toDelete.code : ""}`, { method: "DELETE" });
      } else {
        res = await fetch(`/api/${kind === "wraps" ? "submissions" : "assessments"}/${toDelete.id}`, { method: "DELETE" });
      }
      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }
      if (!res.ok) throw new Error("Delete failed");
      const label = "username" in toDelete ? toDelete.username : "creatorName" in toDelete ? toDelete.creatorName : toDelete.name;
      toast.success(`Deleted ${label}'s record`);
      if (kind === "wraps") setRows((r) => r.filter((x) => x.id !== toDelete.id));
      else if (kind === "tests") setTestRows((r) => r.filter((x) => x.id !== toDelete.id));
      else setQuizRows((r) => r.filter((x) => x.id !== toDelete.id));
      setToDelete(null);
    } catch {
      toast.error("Could not delete record");
    } finally {
      setDeleting(false);
    }
  };

  const exportCsv = () => {
    if (tab === "quizzes") {
      if (quizRows.length === 0) {
        toast.error("Nothing to export");
        return;
      }
      const header = ["Creator", "Title", "Code", "Date", "Questions", "Attempts", "Link"];
      const lines = quizRows.map((r) =>
        [
          `"${r.creatorName.replace(/"/g, '""')}"`,
          `"${r.title.replace(/"/g, '""')}"`,
          `"${r.code}"`,
          fmtDate(r.createdAt),
          r.questionCount,
          r.attempts,
          `${window.location.origin}/quiz/${r.code}`,
        ].join(",")
      );
      const csv = [header.join(","), ...lines].join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `friend-quizzes-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("CSV exported");
      return;
    }

    if (tab === "wraps") {
      if (rows.length === 0) {
        toast.error("Nothing to export");
        return;
      }
      const header = ["Username", "AI Used", "Date", "Overall Score", "Personality Type", "Link"];
      const lines = rows.map((r) =>
        [
          `"${r.username.replace(/"/g, '""')}"`,
          `"${r.aiUsed}"`,
          fmtDate(r.createdAt),
          r.overallScore,
          `"${r.personalityType.replace(/"/g, '""')}"`,
          `${window.location.origin}/wrapped/${r.id}`,
        ].join(",")
      );
      const csv = [header.join(","), ...lines].join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `ai-wrapped-submissions-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("CSV exported");
      return;
    }

    if (testRows.length === 0) {
      toast.error("Nothing to export");
      return;
    }
    const header = ["Name", "Date", "Code", "Archetype", "Label", "Average Dimension Score", "Link"];
    const lines = testRows.map((r) =>
      [
        `"${r.name.replace(/"/g, '""')}"`,
        fmtDate(r.createdAt),
        `"${r.code ?? ""}"`,
        `"${r.archetype.replace(/"/g, '""')}"`,
        `"${r.label.replace(/"/g, '""')}"`,
        r.overallScore,
        `${window.location.origin}/report/${r.code}`,
      ].join(",")
    );
    const csv = [header.join(","), ...lines].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `personality-tests-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("CSV exported");
  };

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const total = tab === "wraps" ? rows.length : tab === "tests" ? testRows.length : quizRows.length;
  const avgScore = useMemo(() => {
    if (tab === "wraps")
      return total ? Math.round(rows.reduce((s, r) => s + r.overallScore, 0) / total) : 0;
    if (tab === "tests")
      return total ? Math.round(testRows.reduce((s, r) => s + r.overallScore, 0) / total) : 0;
    return total
      ? Math.round(quizRows.reduce((s, r) => s + r.attempts, 0) / total)
      : 0;
  }, [tab, rows, testRows, quizRows, total]);

  return (
    <main className="relative flex-1 min-h-screen px-4 pt-8 pb-16">
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute -top-32 right-0 size-96 rounded-full bg-violet-500/25 blur-[120px] animate-pulse-glow" />
        <div className="absolute bottom-0 left-0 size-96 rounded-full bg-fuchsia-500/20 blur-[120px]" />
        <div className="absolute inset-0 bg-grid opacity-60" />
      </div>

      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="eyebrow">Aura · Control room</p>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-tight md:text-5xl">
              Dashboard
            </h1>
            <p className="mt-2 text-sm text-white/50">
              {total} {tab === "wraps" ? "submission" : tab === "tests" ? "test" : "quiz"}
              {total === 1 ? "" : "s"} · {tab === "quizzes" ? "avg attempts" : "average score"} {avgScore}
            </p>
          </div>
          <div className="flex gap-2 items-center">
            <Button variant="outline" onClick={exportCsv}>
              <Download className="mr-2 size-4" /> Export CSV
            </Button>
            <Button variant="outline" onClick={logout}>
              <LogOut className="mr-2 size-4" /> Log out
            </Button>
          </div>
        </div>

        <div className="glass rounded-3xl p-1.5 grid grid-cols-4 gap-1 max-w-xl">
          <button
            onClick={() => {
              setTab("wraps");
              setSearch("");
            }}
            className={cn(
              "rounded-2xl px-4 py-2.5 text-sm font-semibold transition-colors",
              tab === "wraps"
                ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg shadow-fuchsia-500/25"
                : "text-white/60 hover:text-white"
            )}
          >
            🪄 AI Wraps
          </button>
          <button
            onClick={() => {
              setTab("tests");
              setSearch("");
            }}
            className={cn(
              "rounded-2xl px-4 py-2.5 text-sm font-semibold transition-colors",
              tab === "tests"
                ? "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg shadow-fuchsia-500/25"
                : "text-white/60 hover:text-white"
            )}
          >
            🧠 Tests
          </button>
          <button
            onClick={() => {
              setTab("quizzes");
              setSearch("");
            }}
            className={cn(
              "rounded-2xl px-4 py-2.5 text-sm font-semibold transition-colors",
              tab === "quizzes"
                ? "bg-gradient-to-r from-amber-500 to-rose-500 text-white shadow-lg shadow-amber-500/20"
                : "text-white/60 hover:text-white"
            )}
          >
            👀 Quizzes
          </button>
          <button
            onClick={() => {
              setTab("ai-keys");
              setSearch("");
            }}
            className={cn(
              "rounded-2xl px-4 py-2.5 text-sm font-semibold transition-colors",
              tab === "ai-keys"
                ? "bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-violet-500/20"
                : "text-white/60 hover:text-white"
            )}
          >
            🔐 AI Keys
          </button>
          <button
            onClick={() => {
              setTab("music-tracks");
              setSearch("");
            }}
            className={cn(
              "rounded-2xl px-4 py-2.5 text-sm font-semibold transition-colors",
              tab === "music-tracks"
                ? "bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow-lg shadow-pink-500/20"
                : "text-white/60 hover:text-white"
            )}
          >
            🎵 Music Tracks
          </button>
        </div>

        <div className="glass rounded-3xl p-4 grid gap-3 md:grid-cols-2 lg:grid-cols-5">
          <div className="relative lg:col-span-2">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
            <Input
              placeholder={
                tab === "wraps"
                  ? "Search by username..."
                  : tab === "tests"
                    ? "Search by name..."
                    : "Search by creator or title..."
              }
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          {tab === "wraps" ? (
            <Select value={ai} onValueChange={(v) => setAi(v ?? "all")}>
              <SelectTrigger>
                <SelectValue placeholder="All AIs" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All AIs</SelectItem>
                {AI_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>
                    {o.emoji} {o.value}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          ) : (
            <div className="hidden lg:block" />
          )}
          {tab !== "quizzes" && (
            <>
              <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} aria-label="From date" />
              <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} aria-label="To date" />
            </>
          )}
        </div>

        <div className="glass rounded-3xl overflow-hidden">
          {tab === "wraps" ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Username</TableHead>
                  <TableHead>AI Used</TableHead>
                  <TableHead>
                    <button
                      onClick={() => setSort(sort === "score" ? "newest" : "score")}
                      className="inline-flex items-center gap-1 hover:text-white transition-colors"
                    >
                      Score
                      <span className="text-[10px]">{sort === "score" ? "↑" : ""}</span>
                    </button>
                  </TableHead>
                  <TableHead>Personality</TableHead>
                  <TableHead>
                    <button
                      onClick={() => setSort(sort === "oldest" ? "newest" : "oldest")}
                      className="inline-flex items-center gap-1 hover:text-white transition-colors"
                    >
                      Date
                      <span className="text-[10px]">{sort === "oldest" ? "↑" : ""}</span>
                    </button>
                  </TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                      <Loader2 className="mx-auto size-6 animate-spin" />
                      Loading submissions...
                    </TableCell>
                  </TableRow>
                ) : error ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-32 text-center text-destructive">{error}</TableCell>
                  </TableRow>
                ) : rows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                      <Inbox className="mx-auto size-8 mb-2 opacity-50" />
                      No submissions found
                    </TableCell>
                  </TableRow>
                ) : (
                  rows.map((r) => (
                    <TableRow key={r.id} className="group">
                      <TableCell className="font-semibold">{r.username}</TableCell>
                      <TableCell>
                        <span className="inline-flex items-center gap-1.5">
                          {AI_EMOJI[r.aiUsed] ?? "🤖"} {r.aiUsed}
                        </span>
                      </TableCell>
                      <TableCell>
                        <ScoreBadge score={r.overallScore} />
                      </TableCell>
                      <TableCell className="text-muted-foreground max-w-[180px] truncate" title={r.personalityType}>
                        {r.personalityType}
                      </TableCell>
                      <TableCell className="text-muted-foreground whitespace-nowrap">{fmtDate(r.createdAt)}</TableCell>
                      <TableCell>
                        <span className="inline-flex items-center rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                          Completed
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                          <Button size="sm" variant="ghost" render={<Link href={`/admin/${r.id}`} />}>
                            <Eye className="mr-1.5 size-4" /> View
                          </Button>
                          <Button size="sm" variant="ghost" className="text-destructive" onClick={() => setToDelete(r)}>
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          ) : tab === "tests" ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Archetype</TableHead>
                  <TableHead>
                    <button
                      onClick={() => setSort(sort === "score" ? "newest" : "score")}
                      className="inline-flex items-center gap-1 hover:text-white transition-colors"
                    >
                      Avg Dimension Score
                      <span className="text-[10px]">{sort === "score" ? "↑" : ""}</span>
                    </button>
                  </TableHead>
                  <TableHead>Engine</TableHead>
                  <TableHead>
                    <button
                      onClick={() => setSort(sort === "oldest" ? "newest" : "oldest")}
                      className="inline-flex items-center gap-1 hover:text-white transition-colors"
                    >
                      Date
                      <span className="text-[10px]">{sort === "oldest" ? "↑" : ""}</span>
                    </button>
                  </TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                      <Loader2 className="mx-auto size-6 animate-spin" />
                      Loading personality tests...
                    </TableCell>
                  </TableRow>
                ) : error ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-32 text-center text-destructive">{error}</TableCell>
                  </TableRow>
                ) : testRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                      <Inbox className="mx-auto size-8 mb-2 opacity-50" />
                      No personality tests found
                    </TableCell>
                  </TableRow>
                ) : (
                  testRows.map((r) => (
                    <TableRow key={r.id} className="group">
                      <TableCell className="font-semibold">{r.name}</TableCell>
                      <TableCell className="text-muted-foreground max-w-[180px] truncate" title={r.archetype}>
                        {r.archetype}
                      </TableCell>
                      <TableCell>
                        <ScoreBadge score={r.overallScore} />
                      </TableCell>
                      <TableCell>
                        <span
                          className={cn(
                            "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold",
                            r.engine === "groq"
                              ? "bg-amber-500/15 text-amber-300"
                              : r.engine === "openai"
                                ? "bg-sky-500/15 text-sky-300"
                                : "bg-white/10 text-white/55"
                          )}
                        >
                          {engineEmoji(r.engine)} {engineLabel(r.engine)}
                        </span>
                      </TableCell>
                      <TableCell className="text-muted-foreground whitespace-nowrap">{fmtDate(r.createdAt)}</TableCell>
                      <TableCell className="font-mono font-bold">{r.code ?? "—"}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                          <Button size="sm" variant="ghost" render={<Link href={`/admin/test/${r.id}`} />}>
                            <Eye className="mr-1.5 size-4" /> View
                          </Button>
                          <Button size="sm" variant="ghost" className="text-destructive" onClick={() => setToDelete(r)}>
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          ) : tab === "ai-keys" ? (
            <div className="space-y-6">
              <div className="glass rounded-3xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-display text-xl font-bold">AI Provider API Keys</h2>
                  <Button
                    onClick={() => setAddKeyOpen(true)}
                    className="bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white hover:from-violet-400 hover:to-fuchsia-400"
                  >
                    <Key className="mr-2 size-4" /> Add API Key
                  </Button>
                </div>

                {aiKeysLoading ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="size-8 animate-spin text-violet-400" />
                  </div>
                ) : aiKeysError ? (
                  <div className="rounded-xl border border-rose-400/20 bg-rose-500/10 p-4 text-rose-200">
                    {aiKeysError}
                  </div>
                ) : aiKeys.length === 0 ? (
                  <div className="text-center py-12">
                    <Key className="mx-auto size-16 text-white/20 mb-4" />
                    <h3 className="font-semibold text-lg">No API keys configured</h3>
                    <p className="mt-2 text-white/50">Add API keys for AI providers to enable real AI analysis.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {aiKeys.map((k) => {
                      const displayName = k.label?.trim() || k.provider;
                      return (
                        <div
                          key={k.id}
                          className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-4 transition-colors hover:bg-white/[0.05]"
                        >
                          <div className="flex items-center gap-4">
                            <div className="grid size-12 place-items-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-xl">
                              <Key className="size-6" />
                            </div>
                            <div>
                              <p className={`font-semibold text-lg ${k.label ? "" : "capitalize"}`}>{displayName}</p>
                              <p className="text-sm text-white/50">
                                <span className="capitalize">{k.provider}</span> · {k.isActive ? "Active" : "Inactive"} · Updated {fmtDate(k.updatedAt)}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => testKey(k.id, displayName)}
                              disabled={aiKeyTesting === k.id}
                              className="border-white/15 hover:border-violet-400/50 hover:bg-violet-500/10"
                            >
                              {aiKeyTesting === k.id ? (
                                <>
                                  <RotateCcw className="mr-1.5 size-3.5 animate-spin" />
                                  Testing...
                                </>
                              ) : (
                                <>
                                  <RotateCcw className="mr-1.5 size-3.5" />
                                  Test
                                </>
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:bg-rose-500/10"
                              onClick={() => setDeleteKeyId(k.id)}
                            >
                              <Trash2 className="mr-1.5 size-4" /> Delete
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : tab === "music-tracks" ? (
            <div className="space-y-6">
              <div className="glass rounded-3xl p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-display text-xl font-bold">Music Track Spotify URLs</h2>
                  <p className="text-sm text-white/50">Configure Spotify track URLs for each artist. These are used in the Wrapped Music Card for playable previews.</p>
                </div>

                {musicTracksLoading ? (
                  <div className="flex justify-center py-12">
                    <Loader2 className="size-8 animate-spin text-pink-400" />
                  </div>
                ) : musicTracksError ? (
                  <div className="rounded-xl border border-rose-400/20 bg-rose-500/10 p-4 text-rose-200">
                    {musicTracksError}
                  </div>
                ) : (
                  <div className="space-y-4">
                    {[
                      "Asake", "Burna Boy", "Rema", "Wizkid", "Davido", "Tems",
                      "Seyi Vibez", "Odumodublvck", "Ayra Starr", "Kizz Daniel",
                      "Mavado", "Fola",
                      "The Weeknd", "Drake", "SZA", "Travis Scott", "Tyler, The Creator", "Frank Ocean"
                    ].map((artist) => {
                      const urls = musicTracks[artist] || [];
                      return (
                        <div
                          key={artist}
                          className="rounded-xl border border-white/10 bg-white/[0.03] p-4 transition-colors hover:bg-white/[0.05]"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <h3 className="font-semibold text-lg">{artist}</h3>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                setEditTrackArtist(artist);
                                setEditTrackUrls(urls.length > 0 ? [...urls] : ["", "", "", "", ""]);
                              }}
                              className="border-white/15 hover:border-pink-400/50 hover:bg-pink-500/10"
                            >
                              {editTrackArtist === artist ? (
                                <>
                                  <Save className="mr-1.5 size-3.5" />
                                  Save
                                </>
                              ) : (
                                <>
                                  <Edit className="mr-1.5 size-3.5" />
                                  Edit
                                </>
                              )}
                            </Button>
                          </div>
                          {editTrackArtist === artist ? (
                            <>
                              <div className="space-y-2">
                                {Array.from({ length: 5 }).map((_, i) => (
                                  <div key={i} className="flex gap-2">
                                    <span className="w-6 text-center text-xs text-white/50">{i + 1}.</span>
                                    <input
                                      type="url"
                                      value={editTrackUrls[i] || ""}
                                      onChange={(e) => {
                                        const newUrls = [...editTrackUrls];
                                        newUrls[i] = e.target.value;
                                        setEditTrackUrls(newUrls);
                                      }}
                                      placeholder={`Track ${i + 1} Spotify URL`}
                                      className="flex-1 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-white placeholder:text-white/30 focus:border-pink-400/50 focus:ring-pink-400/20"
                                    />
                                  </div>
                                ))}
                              </div>
                              <div className="flex gap-2 pt-2">
                                <Button
                                  size="sm"
                                  onClick={() => saveMusicTracks(artist, editTrackUrls)}
                                  disabled={saveTrackLoading === artist}
                                  className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-400 hover:to-rose-400"
                                >
                                  {saveTrackLoading === artist ? (
                                    <>
                                      <Loader2 className="mr-1.5 size-3.5 animate-spin" />
                                      Saving...
                                    </>
                                  ) : (
                                    <>
                                      <Save className="mr-1.5 size-3.5" />
                                      Save Changes
                                    </>
                                  )}
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    setEditTrackArtist(null);
                                    setEditTrackUrls([]);
                                  }}
                                  className="text-white/60 hover:text-white"
                                >
                                  <X className="mr-1.5 size-3.5" /> Cancel
                                </Button>
                              </div>
                            </>
                          ) : (
                            <>
                              {urls.length > 0 && (
                                <div className="mt-3 flex flex-wrap gap-1.5">
                                  {urls.map((url, i) => (
                                    <a
                                      key={i}
                                      href={url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/20"
                                    >
                                      <ExternalLink className="size-3" />
                                      Track {i + 1}
                                    </a>
                                  ))}
                                </div>
                              )}
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Creator</TableHead>
                  <TableHead>Title</TableHead>
                  <TableHead>Questions</TableHead>
                  <TableHead>Attempts</TableHead>
                  <TableHead>
                    <button
                      onClick={() => setSort(sort === "oldest" ? "newest" : "oldest")}
                      className="inline-flex items-center gap-1 hover:text-white transition-colors"
                    >
                      Date
                      <span className="text-[10px]">{sort === "oldest" ? "↑" : ""}</span>
                    </button>
                  </TableHead>
                  <TableHead>Code</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                      <Loader2 className="mx-auto size-6 animate-spin" />
                      Loading quizzes...
                    </TableCell>
                  </TableRow>
                ) : error ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-32 text-center text-destructive">{error}</TableCell>
                  </TableRow>
                ) : quizRows.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                      <Inbox className="mx-auto size-8 mb-2 opacity-50" />
                      No quizzes found
                    </TableCell>
                  </TableRow>
                ) : (
                  quizRows.map((r) => (
                    <TableRow key={r.id} className="group">
                      <TableCell className="font-semibold">{r.creatorName}</TableCell>
                      <TableCell className="text-muted-foreground max-w-[220px] truncate" title={r.title}>
                        {r.title}
                      </TableCell>
                      <TableCell>{r.questionCount}</TableCell>
                      <TableCell>
                        <span className="inline-flex items-center rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                          {r.attempts} played
                        </span>
                      </TableCell>
                      <TableCell className="text-muted-foreground whitespace-nowrap">{fmtDate(r.createdAt)}</TableCell>
                      <TableCell className="font-mono font-bold">{r.code}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-1 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity">
                          <Button size="sm" variant="ghost" render={<Link href={`/admin/quiz/${r.id}`} />}>
                            <Eye className="mr-1.5 size-4" /> View
                          </Button>
                          <Button size="sm" variant="ghost" className="text-destructive" onClick={() => setToDelete(r)}>
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          )}
        </div>
        <p className="pt-4 text-center text-xs text-white/35">
          Built by <span className="font-semibold text-muted-foreground">Alite</span> · Aura Admin
        </p>
      </div>

      <Dialog open={!!toDelete} onOpenChange={(open) => !open && setToDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {tab === "wraps" ? "Delete submission?" : tab === "tests" ? "Delete test?" : "Delete quiz?"}
            </DialogTitle>
            <DialogDescription>
              This permanently deletes{" "}
              <span className="font-semibold text-white">
                {toDelete
                  ? "username" in toDelete
                    ? toDelete.username
                    : "creatorName" in toDelete
                      ? toDelete.creatorName
                      : toDelete.name
                  : ""}
              </span>
              &apos;s {tab === "wraps" ? "wrapped" : tab === "tests" ? "personality" : "quiz"} record
              {tab === "quizzes" ? " and all its attempts" : ""}. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setToDelete(null)}>Cancel</Button>
            <Button variant="destructive" onClick={confirmDelete} disabled={deleting}>
              {deleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={addKeyOpen} onOpenChange={(open) => !open && (setAddKeyOpen(false), setAddKeyError(null), setNewKeyValue(""), setNewKeyLabel(""))}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add AI Provider API Key</DialogTitle>
            <DialogDescription>
              Add an API key for a provider. You can add multiple keys — even for the same provider — and one is chosen at random for each analysis. Keys are encrypted before storage.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label htmlFor="provider" className="block text-sm font-medium text-white/60 mb-2">
                Provider
              </label>
              <select
                id="provider"
                value={newKeyProvider}
                onChange={(e) => setNewKeyProvider(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-white placeholder:text-white/30 focus:border-violet-400/50 focus:ring-violet-400/20"
              >
                <option value="openai">OpenAI (GPT-4, GPT-3.5)</option>
                <option value="anthropic">Anthropic (Claude)</option>
                <option value="groq">Groq (Llama, Mixtral)</option>
                <option value="deepseek">DeepSeek</option>
                <option value="perplexity">Perplexity</option>
                <option value="google">Google (Gemini)</option>
                <option value="xai">xAI (Grok)</option>
                <option value="together">Together AI</option>
                <option value="mistral">Mistral AI</option>
                <option value="cerebras">Cerebras</option>
              </select>
            </div>
            <div>
              <label htmlFor="keyLabel" className="block text-sm font-medium text-white/60 mb-2">
                Label <span className="text-white/30">(optional)</span>
              </label>
              <input
                id="keyLabel"
                type="text"
                value={newKeyLabel}
                onChange={(e) => setNewKeyLabel(e.target.value)}
                placeholder="e.g. Mistral #2"
                className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-white placeholder:text-white/30 focus:border-violet-400/50 focus:ring-violet-400/20"
              />
            </div>
            <div>
              <label htmlFor="key" className="block text-sm font-medium text-white/60 mb-2">
                API Key
              </label>
              <input
                id="key"
                type="password"
                value={newKeyValue}
                onChange={(e) => setNewKeyValue(e.target.value)}
                placeholder="sk-... or your API key"
                className="w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-white placeholder:text-white/30 focus:border-violet-400/50 focus:ring-violet-400/20"
                autoFocus
              />
            </div>
            {addKeyError && (
              <p className="text-sm text-rose-300">{addKeyError}</p>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setAddKeyOpen(false); setAddKeyError(null); setNewKeyValue(""); }}>
              Cancel
            </Button>
            <Button
              onClick={handleAddKey}
              disabled={addKeyLoading}
              className="bg-gradient-to-r from-violet-500 to-fuchsia-500 hover:from-violet-400 hover:to-fuchsia-400"
            >
              {addKeyLoading ? "Saving..." : "Save Key"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!deleteKeyId} onOpenChange={(open) => !open && setDeleteKeyId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete API Key?</DialogTitle>
            <DialogDescription>
              This will permanently delete the <span className="font-semibold">{deleteKeyDisplayName}</span> API key.
              This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteKeyId(null)}>Cancel</Button>
            <Button variant="destructive" onClick={confirmDeleteKey} disabled={deleting}>
              {deleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </main>
  );
}