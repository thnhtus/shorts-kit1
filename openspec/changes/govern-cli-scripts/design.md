# Design

## Context

See proposal.md - Why. The undocumented CLI scripts are `beats`, `voice`, `css`, `model`, `geo`, `satellite`, `capture`; each already documents its own usage in its source header comment.

## Goals / Non-Goals

**Goals:**
- One governance entry per script in the docs, stating purpose, inputs, outputs, flags and constraints.

**Non-Goals:**
- No script behaviour changes; the entries describe the scripts as they are.

## Decisions

- **Place the entries in the README "Commands" section**, matching how every other CLI entry is already listed there; a separate docs page would duplicate the README.
- **Copy constraints from each script's header comment** (e.g., `beats` measures the beat grid for a promo per docs/promo/ rule 4; `model` needs `blender` on PATH; `capture` writes a manifest for the licence check), so the entries cannot drift from the code.

## Risks / Trade-offs

- [Risk] Entries can drift from the scripts if the scripts change → Mitigation: each entry restates the script's header contract; a later lint can compare them.
- [Risk] README grows long → Mitigation: one line each, in the existing command table style.

## Migration Plan

None (docs-only).
