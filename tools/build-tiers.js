// Build the resolution tiers from the 6 full-res cube faces (f0..f3, up, dn .jpg).
//   node tools/build-tiers.js                      -> src_faces      => docs/img        (GW Bridge)
//   node tools/build-tiers.js src_faces_nyc nyc    -> src_faces_nyc  => docs/img/nyc    (Church St)
// Each tier is a straight Lanczos downsample of the 100MP-class face, saved at its TRUE (smaller) pixel size.
// The viewer upscales every tier to the same screen size, so zooming reveals what each sensor class can't resolve.
const sharp = require('sharp'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), SRC = path.join(ROOT, process.argv[2] || 'src_faces'), OUT = path.join(ROOT, 'docs', 'img', process.argv[3] || '');
const FULL = 4096;
// name -> megapixel-equivalent (full 360° capture). Linear scale = sqrt(MP/100).
const TIERS = { t100: 100, t40: 40, tgo: 16, tph: 8 };
const FACES = ['f0', 'f1', 'f2', 'f3', 'up', 'dn'];
(async () => {
  for (const [name, mp] of Object.entries(TIERS)) {
    const size = Math.round(FULL * Math.sqrt(mp / 100));
    fs.mkdirSync(path.join(OUT, name), { recursive: true });
    for (const f of FACES) {
      const img = sharp(path.join(SRC, f + '.jpg'));
      await (size === FULL ? img : img.resize(size, size, { kernel: 'lanczos3' })).webp({ quality: 88, effort: 5 }).toFile(path.join(OUT, name, f + '.webp'));
    }
    console.log(name, mp + 'MP', size + 'px faces');
  }
  fs.mkdirSync(path.join(OUT, 'prev'), { recursive: true });   // quick-look set shown while the big tiers stream in
  for (const f of FACES) await sharp(path.join(SRC, f + '.jpg')).resize(1024, 1024, { kernel: 'lanczos3' }).webp({ quality: 80 }).toFile(path.join(OUT, 'prev', f + '.webp'));
})();
