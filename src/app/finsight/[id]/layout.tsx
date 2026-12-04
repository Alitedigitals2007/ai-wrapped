import { notFound } from "next/navigation";
import { getStatement } from "@/lib/finsight/actions";
import { StatementNav } from "@/components/finsight/statement-nav";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const statement = await getStatement(id);
  if (!statement) return { title: "Statement Not Found" };
  return {
    title: `${statement.accountName || "Financial Statement"} — FinSight`,
    description: `Financial analysis for ${statement.periodStart ? new Date(statement.periodStart).toLocaleDateString() : "statement"}`,
  };
}

export default async function StatementLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const statement = await getStatement(id);
  if (!statement) notFound();
  return (
    <div className="min-h-screen">
      <StatementNav statement={statement} />
      <main className="relative overflow-hidden px-4 pb-20 pt-24">
        <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-40 left-1/2 h-[34rem] w-[34rem] -translate-x-1/2 rounded-full bg-emerald-500/15 blur-[150px] animate-pulse-glow" />
          <div className="absolute -bottom-48 -right-32 h-[30rem] w-[30rem] rounded-full bg-teal-500/10 blur-[150px]" />
          <div className="absolute inset-0 bg-grid opacity-50" />
        </div>
        {children}
      </main>
    </div>
  );
}