import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ provider: string }> }
) {
  try {
    const { provider } = await params;
    const normalizedProvider = provider.toLowerCase();

    await prisma.aiProviderKey.delete({
      where: { provider: normalizedProvider },
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Failed to delete AI key:", err);
    return NextResponse.json({ error: "Failed to delete key" }, { status: 500 });
  }
}