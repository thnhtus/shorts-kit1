# Design

## Context

See proposal.md - Why. The voiceless-promo branch of `scripts/storyboard.ts` (`todoShot`) and the `--init` scaffold (plus the "lines without a shot" TODO shots in `syncStoryboard`) fabricate shots with `size`, `camera` and `onScreen` set to the string "TODO"; `bun run lint` then reports "N shots still TODO".

## Goals / Non-Goals

**Goals:**
- Generated storyboard.json files contain no "TODO" values; shots are written without `size`, `camera` and `onScreen` until a human fills them in.

**Non-Goals:**
- Filling in the TODO values by hand (each video's shots still need a human decision on size, camera and onScreen).

## Decisions

- Scaffold shots (voiced `--init`, voiceless-promo `todoShot`, and the "lines without a shot" TODO shots in `syncStoryboard`) are written without `size`, `camera` and `onScreen` — those fields are simply omitted, not set to the string "TODO".
- `Shot.camera` and `Shot.onScreen` become optional (they are absent until a shot is planned with them); `checkStoryboard` already tolerates missing values (it warns "no camera move" / "nothing described on screen" via `s.camera?.trim()` / `s.onScreen?.trim()`).

## Risks / Trade-offs

- [Risk] `printShot` prints "undefined" for missing `camera`/`onScreen` → Mitigation: guard the print like the checker does.
- [Risk] Downstream consumers assuming `camera`/`onScreen` are strings → Mitigation: they already use optional access (`?.`); the Shot type is updated to match.

## Migration Plan

None.

## Open Questions

None.
