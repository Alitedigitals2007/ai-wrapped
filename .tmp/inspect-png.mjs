import sharp from "sharp";
const f = "/data/tmp/opencode/downloaded-card.png";
const meta = await sharp(f).metadata();
console.log(meta.width, meta.height, meta.channels, meta.hasAlpha);
const { data } = await sharp(f).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const w = meta.width;
function px(x, y) { const i = (y * w + x) * 4; return [...data.slice(i, i + 4)]; }
for (const [x, y] of [[10,10],[450,150],[20,800],[450,800],[880,1600],[10,1600]]) console.log(x, y, px(x,y));
