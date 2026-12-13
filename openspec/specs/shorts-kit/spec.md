# shorts-kit Specification

## Purpose

The shorts-kit: a Remotion-based kit for making narrated vertical shorts and promos, driven by a coding agent through the pipeline.

## Requirements

### Requirement: The kit covers narrated shorts and promos
The system SHALL support two product modes: narrated vertical shorts (TikTok, YouTube Shorts, Reels) driven by a voice script, and promos (ads, TVCs, launch films) driven by a promo.json with a beat grid and a scratch voice.

#### Scenario: A narrated short
- **WHEN** a narrated short is planned
- **THEN** it runs through the pipeline: brief, facts, flow, visual types, scaffold, narration, TTS, art direction, scenes, render → normalize → encode, cover and hand-off

### Requirement: The kit is driven by a coding agent
The system SHALL be operable by a coding agent through the skill commands (`sk-pipeline`, `sk-promo`) and CLI commands (`bun run …`), with rules in SOUL.md, docs/ for flows, visual types and shots, and the fact ledger in docs/facts/.

#### Scenario: An agent drives a video
- **WHEN** a video is requested
- **THEN** the agent works through the skill commands and CLI commands, with the rules from SOUL.md and the fact ledger from docs/facts/
