import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { dbErrorMessage } from "@/lib/db-errors";

export async function GET() {
  try {
    const rows = await prisma.musicTrack.findMany({
      orderBy: { artist: "asc" },
    });

    const tracks: Record<string, string[]> = {};
    for (const row of rows) {
      tracks[row.artist] = row.urls;
    }

    return NextResponse.json({ tracks });
  } catch (err) {
    console.error("Failed to load music tracks:", err);
    return NextResponse.json(
      { error: dbErrorMessage(err) ?? "Failed to load music tracks" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { artist, urls } = body;

    if (!artist || typeof artist !== "string" || !Array.isArray(urls)) {
      return NextResponse.json({ error: "Artist and urls array are required" }, { status: 400 });
    }

    const cleanUrls = (urls as unknown[])
      .filter((url): url is string => typeof url === "string")
      .map((url) => url.trim())
      .filter(Boolean);

    if (cleanUrls.length === 0) {
      await prisma.musicTrack.deleteMany({ where: { artist } });
      return NextResponse.json({ artist, urls: [], message: "Music tracks cleared" });
    }

    const saved = await prisma.musicTrack.upsert({
      where: { artist },
      update: { urls: cleanUrls },
      create: { artist, urls: cleanUrls },
    });

    return NextResponse.json({
      artist: saved.artist,
      urls: saved.urls,
      message: "Music tracks saved successfully",
    });
  } catch (err) {
    console.error("Failed to save music tracks:", err);
    return NextResponse.json(
      { error: dbErrorMessage(err) ?? "Failed to save music tracks" },
      { status: 500 }
    );
  }
}
