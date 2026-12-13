# Tasks

## 1. Remove TODO fabrication from storyboard scaffolds

- [x] 1.1 Change the three scaffold sites to omit `size`, `camera` and `onScreen` instead of writing the string "TODO": the voiceless-promo `todoShot` (scripts/storyboard.ts), the narrated `--init` scaffold (scripts/storyboard.ts), and the "lines without a shot" push in `syncStoryboard` (scripts/lib/storyboard.ts)
- [x] 1.2 Update the `Shot` type in `scripts/lib/storyboard.ts` so `camera` and `onScreen` are optional, matching the other fields
- [x] 1.3 Update `printShot` in `scripts/storyboard.ts` to print a placeholder instead of "undefined" when `camera`/`onScreen` are absent
- [ ] 1.4 Verify: `bun run storyboard <id> --init` produces a storyboard.json with no "TODO" values, and `openspec validate finish-storyboard-todos` stays green

## Workflow follow-up

- Archive the change after the project review requirements are satisfied.
