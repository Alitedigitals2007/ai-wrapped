import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { encryptApiKey } from "@/lib/crypto/keys";
import { dbErrorMessage } from "@/lib/db-errors";

export async function GET() {
  try {
    const keys = await prisma.aiProviderKey.findMany({
      orderBy: [{ provider: "asc" }, { createdAt: "asc" }],
    });

    return NextResponse.json({
      keys: keys.map((k) => ({
        id: k.id,
        provider: k.provider,
        label: k.label,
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
    const { provider, key, label } = body;

    if (!provider || !key) {
      return NextResponse.json({ error: "Provider and key are required" }, { status: 400 });
    }

    const normalizedProvider = String(provider).toLowerCase();
    const encryptedKey = await encryptApiKey(String(key));

    const saved = await prisma.aiProviderKey.create({
      data: {
        provider: normalizedProvider,
        label: typeof label === "string" && label.trim() ? label.trim() : null,
        encryptedKey,
        isActive: true,
      },
    });

    return NextResponse.json({
      id: saved.id,
      provider: saved.provider,
      label: saved.label,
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
