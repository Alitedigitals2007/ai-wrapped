import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { encryptApiKey } from "@/lib/crypto/keys";
import { dbErrorMessage } from "@/lib/db-errors";

export async function GET() {
  try {
    const keys = await prisma.aiProviderKey.findMany({
      orderBy: { provider: "asc" },
    });

    return NextResponse.json({
      keys: keys.map((k) => ({
        provider: k.provider,
        isActive: k.isActive,
        createdAt: k.createdAt,
        updatedAt: k.updatedAt,
        hasKey: true,
      })),
    });
  } catch (err) {
    console.error("Failed to list AI keys:", err);
    return NextResponse.json(
      { error: dbErrorMessage(err) ?? "Failed to list keys" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { provider, key, isActive } = body;

    if (!provider || !key) {
      return NextResponse.json({ error: "Provider and key are required" }, { status: 400 });
    }

    const normalizedProvider = provider.toLowerCase();
    const encryptedKey = await encryptApiKey(key);

    const saved = await prisma.aiProviderKey.upsert({
      where: { provider: normalizedProvider },
      update: { encryptedKey, isActive: isActive ?? true },
      create: { provider: normalizedProvider, encryptedKey, isActive: isActive ?? true },
    });

    return NextResponse.json({
      provider: saved.provider,
      isActive: saved.isActive,
      createdAt: saved.createdAt,
      updatedAt: saved.updatedAt,
    });
  } catch (err) {
    console.error("Failed to save AI key:", err);
    return NextResponse.json(
      { error: dbErrorMessage(err) ?? "Failed to save key" },
      { status: 500 }
    );
  }
}