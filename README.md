# Not all images are made equal

An interactive 360° street-level view of the **George Washington Bridge (upper level, I-95 into Manhattan)** captured by a
Cyclomedia 100MP Cyclorama, built to show what resolution actually buys you.

Pan and zoom anywhere in the scene, then compare the **same image** at four pixel budgets. Only the first tier is a real capture: the other three are that 100MP image **resampled down** to 40, 16 and 8 megapixels of full-360° resolution. They illustrate what less resolution costs; they are not photos from other cameras.

| Tier | Equivalent pixels (360°) | Detail vs 100MP |
|---|---|---|
| Cyclomedia 100MP (original) | 100 MP | 100 % |
| 40MP equivalent (resampled) | 40 MP | 63 % |
| 16MP equivalent (resampled) | 16 MP | 40 % |
| 8MP equivalent (resampled) | 8 MP | 28 % |

16MP and 8MP are roughly the size of 5.3K and 4K video frames, but those cameras put their pixels in a narrow forward view; here they are spread over 360°. Aimed straight at one sign, a real action camera or phone would put more pixels on it than these equivalents do.

The page is a single static `docs/index.html` (no framework, no build step, no server). Host it on GitHub Pages, or embed it.

## Two scenes

* **GW Bridge** (default): highway signs, distant panels, cables and steel.
* **Church St · Oculus** (`?scene=nyc`): a pedestrian-safety scene at Church St and Fulton St, Lower Manhattan (recording `W0B16X7N`, Sep 2024): walk and don't-walk signals, crosswalk paint and cracks, a taxi's roof light and phone number, and a far intersection. Use the scene buttons under the title.

## What to look at

The **Look here** guide jumps to spots where resolution changes the answer. GW Bridge:

1. Overhead gantry sign, the orange *Clearance 13′-6″* tag (watch the digits at 8MP)
2. A roadside *No Trucks Right Lane* sign at mid-range
3. Distant overhead exit signs far down the deck
4. A far-away building: window and floor lines
5. Bridge cable and steel: strand, bolt and surface detail
6. Full-scene slider, 100MP vs 8MP

Church St · Oculus: the walk signal and one-way sign (all tiers still read it at ~55 ft), the don't-walk lamp's individual LEDs, cracks in the crosswalk paint, the taxi's roof number and phone number, the far intersection (~200 ft), and a full-scene slider.

Modes: **Explore** (one tier), **Compare** (draggable split between any two tiers), **All four** (synchronized 2×2).
**Reading distance** (chart icon) turns pixels into feet: how far away can a sign of a given letter height still be read?
**Raw pixels** (grid icon) switches off smoothing so individual source pixels are visible.

Keys: drag / arrows pan · wheel / pinch / `+` `-` zoom · `1`-`4` pick tier (`Shift`+number = right side in Compare) · `E` `S` `Q` modes · `P` pixels · `F` fullscreen.

## Publish on GitHub Pages

1. Push this repo, then **Settings → Pages → Build from branch → `main` / `/docs`**.
2. Your page is at `https://<user-or-org>.github.io/<repo>/`.

## Embed

```html
<iframe src="https://<user-or-org>.github.io/<repo>/?ui=min"
        style="width:100%;height:640px;border:0;border-radius:12px"
        allow="fullscreen" loading="lazy"></iframe>
```

URL parameters (all optional):

| Param | Values | Example |
|---|---|---|
| `mode` | `single` `split` `quad` | `?mode=quad` |
| `a`, `b` | `t100` `t40` `tgo` `tph` (left / right tier) | `?mode=split&a=t100&b=tph` |
| `yaw`, `pitch`, `fov` | compass heading °, tilt °, horizontal field of view ° | `?yaw=95.3&pitch=6.5&fov=18&mode=quad` |
| `pix` | `1` shows raw pixels | `?pix=1` |
| `ui` | `min` hides title, guide, readouts for a clean embed | `?ui=min` |

Handy deep link, the clearance sign in all four tiers:
`?mode=quad&yaw=95.3&pitch=6.5&fov=18`

## How the comparison is built

* **One capture.** Recording `W0BB55GQ` (Oct 2024) rendered through the Cyclomedia Panorama Rendering API as six 4096 px cube faces (90.5° each so edges overlap).
* **Tiers.** The 100MP faces are Lanczos-downsampled by `sqrt(MP / 100)` and stored at their true smaller size (4096 → 2591 → 1638 → 1159 px per face). The viewer renders every tier at the same screen size, so zooming shows what the lower pixel budgets never captured.
* **Simulated tiers, generous to the lower ones.** Only resolution changes, with no noise, motion blur, lens softness or compression added, so real low-end captures would typically look worse. All tiers are scaled to equal 360° coverage; a forward-facing camera concentrates its pixels on a narrow view and would resolve more per degree than shown. The 40MP tier looks close to 100MP in most views, so the clear gaps are 100MP/40MP against 16MP and 8MP.
* **Renderer.** Custom WebGL2 cube-map viewer (`texture2DArray`, trilinear mipmaps). Magnification readout is in source pixels of the 100MP tier.

Resolution threshold math (Reading distance): `distance = letter height / tan(pixels needed / pixels-per-degree)`, with ~35 px/° for the 100MP tier at the face centre.

## Rebuilding the tiers

```powershell
npm install
$env:CM_USER="..."; $env:CM_PASS="..."; $env:CM_API_KEY="..."
node tools/fetch-faces.js W0BB55GQ     # -> src_faces/*.jpg  (git-ignored, licensed source imagery)
node tools/build-tiers.js              # -> docs/img/{t100,t40,tgo,tph,prev}/*.webp
# Church St scene:
node tools/fetch-faces.js W0B16X7N src_faces_nyc
node tools/blur-nyc.js
node tools/build-tiers.js src_faces_nyc nyc   # -> docs/img/nyc/...
node tools/serve.js 3350               # preview at http://127.0.0.1:3350
```

To use a different location, change the recording id and the `TARGETS` list (yaw / pitch / fov) in `docs/index.html`; `window.__cam()` in the browser console prints the current view for calibrating new targets.

## Notes

* **Weight:** about 17 MB of images in total; a ~0.6 MB preview shows immediately, then the tiers stream in. Desktop GPUs handle All-four mode easily (roughly 0.5–0.9 GB of texture memory); phones work but are best in Explore / Compare.
* **Rights:** imagery is © Cyclomedia. Check the sharing policy before making the repo or Pages site public. Pages from a private repo needs a paid GitHub plan.
* **Privacy:** GW Bridge: licence plates (and one trailer ID) are blurred in the source faces by `tools/blur-plates.js` before the tiers are built. Church St: the Cyclomedia render already blurs most faces and plates; `tools/blur-nyc.js` blurs the faces and one plate sliver that were left visible. Originals stay local in `src_faces/_orig` and `src_faces_nyc/_orig` (git-ignored). Boxes are hand-placed for these recordings, so check or redo them if you swap in a different location. Very small, distant people were not individually checked.
* **Distances and sign sizes** shown in callouts are estimates: ground objects from the camera height (about 7.3 ft on the Church St recording) and viewing angle, otherwise from apparent size. Sign sizes are assumed standard sizes.
