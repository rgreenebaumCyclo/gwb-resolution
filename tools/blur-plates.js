// Blur licence plates (and a trailer ID) in the source cube faces before building tiers.
// Boxes are in full-res face pixels [left, top, width, height]. Originals are read from src_faces/_orig.
const sharp = require('sharp'), path = require('path'), fs = require('fs');
const SRC = path.join(__dirname, '..', 'src_faces');
const BOXES = {
  f1: [[1250,2209,43,29],[1798,2298,68,44],[1138,2184,32,22],[2192,2142,24,16],[2290,2167,32,22],[2537,2189,36,22],[1955,2108,45,26]],
  f3: [[2513,2243,54,30],[3026,2252,58,32]],
};
(async () => {
  for (const [face, boxes] of Object.entries(BOXES)) {
    const orig = path.join(SRC, '_orig', face + '.jpg');
    const parts = [];
    for (const [left, top, width, height] of boxes) {
      const buf = await sharp(orig).extract({ left, top, width, height }).blur(7).toBuffer();
      parts.push({ input: buf, left, top });
    }
    await sharp(orig).composite(parts).jpeg({ quality: 95 }).toFile(path.join(SRC, face + '.jpg'));
    console.log(face, boxes.length, 'regions blurred');
  }
})();
