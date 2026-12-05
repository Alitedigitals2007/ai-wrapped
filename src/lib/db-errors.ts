export function dbErrorMessage(err: unknown): string | null {
  if (typeof err === "object" && err !== null && "code" in err) {
    const code = (err as { code?: string }).code;
    if (code === "P2021") {
      return "Database tables are missing. Run `npx prisma db push` (or redeploy) to sync the schema.";
    }
    if (code === "P1001" || code === "P1000" || code === "P1017") {
      return "Cannot reach the database. Check DATABASE_URL.";
    }
  }
  return null;
}
