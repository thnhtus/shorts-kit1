# Proposal

## Why

The story pipeline steps in `docs/making-a-video.md` and the pipeline order in `SOUL.md` are listed as an ordered list, but unlike the promo pipeline (which has explicit "Gates before the build" in `docs/promo/README.md`), there are no written gate criteria stating what must be true before moving to the next step. Ambiguity there leads to rework (a video built past a step whose gate was not met).

## What Changes

Add a "Gates" section to `docs/making-a-video.md`, after step 11, listing the story pipeline's gates in order, each with its check (command and what "done" means).

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

(none)

## Impact

- Affected doc: `docs/making-a-video.md`.
- No code, scripts or config are modified.
