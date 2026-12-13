# Proposal

## Why

Nhiều nhóm trong `src/shared/` chưa có entry tương ứng trong `docs/visuals/` (14 nhóm trong `src/shared/` so với 11 entry trong `docs/visuals/`). Mô tả của từng component nằm ở doc comment của file, nhưng chưa được lưu lại dưới dạng capability spec — nên mở rộng các nhóm này (thêm component, đổi hành vi, thêm visual type) sẽ thiếu contract.

## What Changes

Tạo một capability spec mới cho mỗi nhóm trong `src/shared/` chưa được phản ánh trong `docs/visuals/`:

- `visual/audio` (music bed + bundled CC0 SFX)
- `visual/caption` (word-timed captions và kinetic type primitives)
- `visual/chart` (scale-true charts: compare bars, odometer, progress ring, unit grid)
- `visual/figures` (walking/sitting/sleeping SVG figures)
- `visual/fixtures` (demo fixtures: brand, look, motion, polish, page cam 2D)
- `visual/frame` (safe zones, backdrop, HUD, clip/pip templates, watermark)
- `visual/fx` (film grain, vignette, flash cut)
- `visual/marks` (arrows, underlines, cross-outs, stamps)
- `visual/motion` (camera moves, handheld, iso, page cam, vertical ticker)
- `visual/nature` (sky, sea, land, sun, moon, stars, clouds, rain, birds, grass)
- `visual/props` (speech bubble, tick badge, browser window, camp/flora/structures/vehicles)
- `visual/style` (style layer: palette, caption skin, stage)
- `visual/three` (Three.js shot kit: Shot3D, camera rigs, lighting, path cameras)

(`map` đã được phản ánh qua `docs/visuals/globe.md` và `satellite-map.md` — không tạo capability mới.)

## Capabilities

### New Capabilities

- `visual/audio`: music bed under the voice plus the bundled CC0 SFX pack
- `visual/caption`: word-timed captions and kinetic type primitives (Typewriter, WordSlam, DigitRoll, BigCount, Chip, SlotWord, StrikeReplace, InfoStrip, DayClock)
- `visual/chart`: charts that stay true to scale (CompareBars, Odometer, ProgressRing, UnitGrid)
- `visual/figures`: figures built from SVG shapes on a skeleton (Figure, Fish, Person)
- `visual/fixtures`: demo fixtures (Brand, Look, Motion, Polish, PageCam2D, Fixtures)
- `visual/frame`: platform safe zones and frame-level building blocks (SafeZones, Backdrop, ChapterHud, ClipCard, FootageStage, PipShot, PromoTemplate, RecreationTag, SafeCheck, ShortsTemplate, Watermark)
- `visual/fx`: film grain, vignette, flash cut
- `visual/marks`: hand-drawn marks (ArrowMark, Underline, CrossOut, Stamp)
- `visual/motion`: camera moves, handheld shake, iso, page cam, vertical ticker
- `visual/nature`: sky, sea, land, sun, moon, stars, clouds, rain, birds, grass, tall grass
- `visual/props`: drawn UI pieces (speech bubble, tick badge, browser window) plus camp/flora/structures/vehicles
- `visual/style`: the style layer (palette roles, caption skin, stage)
- `visual/three`: Three.js shot kit (Shot3D, camera rigs, lighting, path cameras, effects, flat panel, glide paths)

### Modified Capabilities

(none)

## Impact

- Affected code: `src/shared/<group>/` for the 13 groups listed above.
- `docs/visuals/README.md` cross-links to the new capability specs.
- Planning-only change: no runtime code, scripts or config are modified.
