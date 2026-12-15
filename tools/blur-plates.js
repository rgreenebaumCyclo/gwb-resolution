// Blur licence plates (and a trailer ID) in the source cube faces before building tiers.
// Boxes are in full-res face pixels [left, top, width, height]. Originals are read from src_faces/_orig.
const sharp = require('sharp'), path = require('path'), fs = require('fs');
const SRC = path.join(__dirname, '..', 'src_faces');
const BOXES = {
  f1: [[1240,2200,60,45],[1780,2270,105,85],[1125,2175,55,40],[2185,2135,40,30],[2280,2160,50,35],[2530,2180,55,40],[1945,2105,60,35]],
  f3: [[2505,2235,70,45],[3015,2245,80,45]],
};
(async () => {
  for (const [face, boxes] of Object.entries(BOXES)) {
    const orig = path.join(SRC, '_orig', face + '.jpg');
    const parts = [];
    for (const [left, top, width, height] of boxes) {
      const buf = await sharp(orig).extract({ left, top, width, height }).blur(14).toBuffer();
      parts.push({ input: buf, left, top });
    }
    await sharp(orig).composite(parts).jpeg({ quality: 95 }).toFile(path.join(SRC, face + '.jpg'));
    console.log(face, boxes.length, 'regions blurred');
  }
})();
