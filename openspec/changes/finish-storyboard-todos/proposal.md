# Proposal

## Why

`bun run storyboard <voiceless-promo-id> --init` writes one shot per scene with `size`, `camera` and `onScreen` set to the string "TODO", and `--sync` adds TODO shots for new scenes. `bun run lint` then reports "N shots still TODO", so a storyboard containing TODO shots cannot be used to build scenes.

## What Changes

- The scaffold shots (voiced `--init`, voiceless-promo `todoShot`, and the "lines without a shot" TODO shots in `syncStoryboard`) are written without `size`, `camera` and `onScreen` — those fields are simply omitted, not set to the string "TODO".

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

(none)

## Impact

- Affected code: `scripts/storyboard.ts` (the voiceless-promo branch and the `--sync` TODO-shot path).
- `bun run lint`'s "N shots still TODO" warning stays as a guard for hand-edited storyboards.
