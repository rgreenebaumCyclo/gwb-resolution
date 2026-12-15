// Download the six cube faces of one Cyclomedia recording via the Panorama Rendering API.
//   CM_USER=... CM_PASS=... CM_API_KEY=... node tools/fetch-faces.js [recordingId]
// Writes src_faces/{f0,f1,f2,f3,up,dn}.jpg (4096 px, 90.5° so the edges overlap slightly). Credentials come from the
// environment only; nothing is stored. src_faces/ is git-ignored: the source imagery is licensed, only the derived tiers are published.
const https = require('https'), fs = require('fs'), path = require('path');
const { CM_USER, CM_PASS, CM_API_KEY } = process.env;
if (!CM_USER || !CM_PASS || !CM_API_KEY) { console.error('Set CM_USER, CM_PASS and CM_API_KEY'); process.exit(1); }
const ID = process.argv[2] || 'W0BB55GQ', N = 4096, FOV = 90.5, OUT = path.join(__dirname, '..', process.argv[3] || 'src_faces');
const FACES = { f0:[0,0], f1:[90,0], f2:[180,0], f3:[270,0], up:[0,90], dn:[0,-90] };   // [yaw (compass), pitch]
const auth = 'Basic ' + Buffer.from(CM_USER + ':' + CM_PASS).toString('base64');
const get = p => new Promise((res, rej) => https.get({ host:'atlasapi.cyclomedia.com', path:p, headers:{ Authorization:auth }, timeout:60000 }, r => {
  const b = []; r.on('data', d => b.push(d)); r.on('end', () => res({ status:r.statusCode, buf:Buffer.concat(b) })); }).on('error', rej));
(async () => {
  fs.mkdirSync(OUT, { recursive:true });
  for (const [k, [yaw, pitch]] of Object.entries(FACES)) {
    const r = await get(`/api/PanoramaRendering/Render/${ID}?width=${N}&height=${N}&yaw=${yaw}&pitch=${pitch}&hfov=${FOV}&apiKey=${encodeURIComponent(CM_API_KEY)}`);
    if (r.status !== 200) throw new Error(`${k}: HTTP ${r.status}`);
    fs.writeFileSync(path.join(OUT, k + '.jpg'), r.buf); console.log('saved', k);
  }
})().catch(e => { console.error(e.message); process.exit(1); });
