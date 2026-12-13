# visual/caption Specification

## Purpose

Word-timed captions and kinetic type primitives for illustrated scenes.

## Requirements

### Requirement: Running captions render 2–4 words at a time
Captions SHALL render 2–4 words at a time, never across a sentence end, with the word being spoken in `palette.accent`; the block's bottom edge sits at `captionBottomShare` of the frame height above the bottom edge, inside the panel width.

#### Scenario: Caption during a spoken line
- **WHEN** a caption block is placed for a spoken line
- **THEN** the block shows 2–4 words, the spoken word is in `palette.accent`, and the block stays inside the panel width

### Requirement: Typewriter requires a source
Typewriter SHALL type text out letter by letter with a cursor, and the `source` prop is required so typed text names a real record.

#### Scenario: Typing a quote
- **WHEN** Typewriter renders with a `source`
- **THEN** letters appear one by one with a cursor, and the typed text is the source's text

### Requirement: WordSlam is reserved for the punch
WordSlam SHALL be reserved for the punch (the turn, the number nobody expected): one word drops from large, lands with a shake and a shock ring.

#### Scenario: One word hits the frame
- **WHEN** WordSlam is used for the punch
- **THEN** the word drops from large and lands with a shake and a shock ring
