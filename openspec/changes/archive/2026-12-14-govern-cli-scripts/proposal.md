# Proposal

## Why

Several CLI entry points (`beats`, `voice`, `css`, `model`, `geo`, `satellite`, `capture`) are used by the pipeline but their intended use, constraints and licence rules are scattered (README mentions, code comments). A reader cannot tell what each command does, what it requires, or what it must not do.

## What Changes

Add a governance section for the undocumented CLI scripts to the docs (README "Commands" area), one entry per script: purpose, inputs, outputs, flags, and constraints (e.g., `beats` measures the beat grid for a promo per docs/promo/ rule 4; `model` needs `blender` on PATH and writes `public/models/gen/<name>.glb`; `capture` writes real pixels and a manifest for the licence check).

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

(none)

## Impact

- Affected docs: README "Commands" section and/or a new docs page.
- No code, scripts or config are modified.
