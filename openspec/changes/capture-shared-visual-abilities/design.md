# Design

## Context

See proposal.md - Why. The change records, as spec deltas, the shared visual abilities in `src/shared/` that have no counterpart in `docs/visuals/`.

## Goals / Non-Goals

**Goals:**
- One spec capability per undocumented `src/shared/` group, so each group's observable behavior has a contract.
- Reuse the doc comments of the source files as the source of the requirement wording (scale rules, safe-zone geometry, determinism rules, licence notes).

**Non-Goals:**
- No runtime code, script or config changes; this is a planning-only change.
- `map` is not captured: it is already represented by `docs/visuals/globe.md` and `docs/visuals/satellite-map.md`.

## Decisions

- **One capability per `src/shared/` group** (paths `visual/<group>`, e.g. `visual/caption`, `visual/chart`), not fewer broader capabilities: each group already reads as one visual type (captions, charts, marks, nature, 3D, style…), and a broad catch-all would not survive growth.
- **Path prefix `visual/`**: keeps the new capabilities namespaced away from future domain-level capabilities (e.g. `identity/user-auth`), while matching the flat layout of the project.
- **Requirement wording is lifted from the source file doc comments** (BackgroundMusic, SafeZones, Grain, CompareBars, Figure, Shot3D, …) rather than invented, so the specs stay checkable against the code.

## Risks / Trade-offs

- [Risk] Specs restate implementation details from comments and can drift from the code → Mitigation: scenarios are written as observable behavior (WHEN/THEN), not as file lists; `openspec validate` checks structure only.
- [Risk] 13 capabilities is a lot of delta files → Mitigation: each file is one small capability; `map` is deliberately excluded.
