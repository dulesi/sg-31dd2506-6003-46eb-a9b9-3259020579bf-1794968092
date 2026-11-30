/* eslint-disable @typescript-eslint/no-require-imports */
const sharp = require("sharp");
const pngToIco = require("png-to-ico").default;
const fs = require("fs");
const path = require("path");

const SRC = path.join(__dirname, "..", "public", "favicon-transparent-512.png");
const OUT_DIR = path.join(__dirname, "..", "public");

async function run() {
  await sharp(SRC)
    .resize(192, 192, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toFile(path.join(OUT_DIR, "icon-192.png"));

  const logoSize512 = Math.round(512 * 0.7);
  const logoResized512 = await sharp(SRC)
    .resize(logoSize512, logoSize512, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  await sharp({
    create: {
      width: 512,
      height: 512,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 }
    }
  })
    .composite([{ input: logoResized512, gravity: "center" }])
    .png()
    .toFile(path.join(OUT_DIR, "icon-512.png"));

  const favSizes = [16, 32, 48];
  const favBuffers = [];
  for (const size of favSizes) {
    const buf = await sharp(SRC)
      .resize(size, size, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();
    favBuffers.push(buf);
  }
  const icoBuf = await pngToIco(favBuffers);
  fs.writeFileSync(path.join(OUT_DIR, "favicon.ico"), icoBuf);

  console.log("DONE");
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});