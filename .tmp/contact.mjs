import sharp from "sharp";
import fs from "node:fs";
const dir = "/data/tmp/opencode/all";
const files = fs.readdirSync(dir).filter(f => f.endsWith(".png")).sort();
const cols = 6, rows = 3, w = 230, h = 408, gap = 8;
const sheetW = cols * w + (cols + 1) * gap;
const sheetH = rows * h + (rows + 1) * gap;
const composites = [];
for (let i = 0; i < files.length && i < cols * rows; i++) {
  const buf = await sharp(`${dir}/${files[i]}`).resize(w, h, { fit: "cover", position: "top" }).toBuffer();
  composites.push({ input: buf, left: gap + (i % cols) * (w + gap), top: gap + Math.floor(i / cols) * (h + gap) });
}
await sharp({ create: { width: sheetW, height: sheetH, channels: 3, background: "#111" } })
  .composite(composites).png().toFile("/data/tmp/opencode/contact-sheet.png");
console.log("sheet", sheetW, sheetH);
