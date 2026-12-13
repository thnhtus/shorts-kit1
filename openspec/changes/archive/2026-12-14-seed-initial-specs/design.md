# Design

## Context

See proposal.md - Why. `openspec/specs/` was empty; the project's durable capabilities were only described in README/SOUL/docs.

## Goals / Non-Goals

**Goals:**
- Seed the first capability spec so future changes have an initial contract to build on.

**Non-Goals:**
- Migrating the remaining README "What is in the box" inventory into specs (that would be a separate change).

## Decisions

- One umbrella capability `shorts-kit`, because the project has no established spec organization yet and the README already presents the kit as one product.

## Risks / Trade-offs

- [Risk] The umbrella capability is broad → Mitigation: it states the two product modes and the agent-driven workflow; detailed capabilities (visual types, flows, rules) can be split out by later changes.

## Migration Plan

None.
