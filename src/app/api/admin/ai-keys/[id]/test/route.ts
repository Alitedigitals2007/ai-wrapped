import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { dbErrorMessage } from "@/lib/db-errors";
import { decryptApiKey, testApiKey } from "@/lib/crypto/keys";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const keyRecord = await prisma.aiProviderKey.findUnique({
      where: { id },
    });

    if (!keyRecord) {
      return NextResponse.json({ error: "Key not found" }, { status: 404 });
    }

    const decryptedKey = await decryptApiKey(keyRecord.encryptedKey);
    const result = await testApiKey(keyRecord.provider, decryptedKey);

    return NextResponse.json(result);
  } catch (err) {
    console.error("Failed to test AI key:", err);
    return NextResponse.json(
      { success: false, error: dbErrorMessage(err) ?? "Failed to test key" },
      { status: 500 }
    );
  }
}
