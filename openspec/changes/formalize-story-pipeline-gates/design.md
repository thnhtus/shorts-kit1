# Design

## Context

See proposal.md - Why. The story pipeline steps are listed in order in docs/making-a-video.md and SOUL.md, but no written gate criteria define what "done" means at each step boundary.

## Goals / Non-Goals

**Goals:**
- A "Gates" section in docs/making-a-video.md, in pipeline order, each gate with its check.

**Non-Goals:**
- New checks or lint rules; the existing per-step checks (lint, facts, still, ffprobe) stay the enforcement.

## Decisions

- Gates are stated as "the step is done only when its output passes its check", mirroring the promo gates in docs/promo/README.md.

## Risks / Trade-offs

- [Risk] The list can drift from the steps → Mitigation: it is appended to the same runbook, one bullet per step.

## Migration Plan

None.
