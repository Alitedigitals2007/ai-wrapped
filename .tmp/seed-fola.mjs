import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
const urls = Array(5).fill("https://open.spotify.com/track/0VjIjW4GlUZAMYd2vXMi3b");
await prisma.musicTrack.upsert({ where: { artist: "Fola" }, update: { urls }, create: { artist: "Fola", urls } });
console.log("fola ok");
await prisma.$disconnect();
