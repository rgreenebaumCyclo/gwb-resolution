// Extra privacy blur for the Church St scene: faces (and one plate sliver) that the Cyclomedia render left unblurred.
// Cyclomedia already blurs most faces and plates; these are hand-placed boxes [left, top, width, height] in full-res face pixels.
// Originals are read from src_faces_nyc/_orig (git-ignored).
const sharp = require('sharp'), path = require('path');
const SRC = path.join(__dirname, '..', 'src_faces_nyc');
const BOXES = {
  f0: [[358,2074,40,44],[707,2038,38,42],[848,2120,56,56],[1970,2060,30,32]],
  f1: [[38,2115,46,46],[915,2050,34,32],[2685,2068,46,46],[3190,2135,44,48],[3780,2180,62,66]],
  f3: [[395,2238,60,36]],
};
(async () => {
  for (const [face, boxes] of Object.entries(BOXES)) {
    const orig = path.join(SRC, '_orig', face + '.jpg');
    const parts = [];
    for (const [left, top, width, height] of boxes)
      parts.push({ input: await sharp(orig).extract({ left, top, width, height }).blur(9).toBuffer(), left, top });
    await sharp(orig).composite(parts).jpeg({ quality: 95 }).toFile(path.join(SRC, face + '.jpg'));
    console.log(face, boxes.length, 'regions blurred');
  }
})();
