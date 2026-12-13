# visual/marks Specification

## Purpose

Hand-drawn marks drawn onto the subject or the text: arrows, underlines, cross-outs and stamps, placed so they read at phone size.

## Requirements

### Requirement: ArrowMark points from label to target
ArrowMark SHALL draw a hand-drawn arrow from a label to the spot that is named; positive `bend` SHALL curve the shaft to the left of the direction of travel.

#### Scenario: Arrow from a label to a target
- **WHEN** ArrowMark renders from a label to a target point
- **THEN** the arrow starts at the label and ends at the target, curving per `bend`

### Requirement: Underline draws with the voice
Underline SHALL draw a marker stroke under a word or line, left to right as the voice says it; `double` SHALL add a second, shorter stroke for the one word that matters most.

#### Scenario: Underline with `double`
- **WHEN** Underline renders with `double`
- **THEN** the marker draws left to right as the voice says it, with a second shorter stroke for the one word that matters most

### Requirement: CrossOut is red, late, and paired with glitch or drop
CrossOut SHALL draw a red X at the exact spot that is wrong; the second stroke SHALL come a beat after the first, and CrossOut SHALL only pair with `glitch` or `drop`, never with a real tragedy.

#### Scenario: CrossOut over a myth
- **WHEN** CrossOut renders at the spot that is wrong
- **THEN** the X is red, the second stroke comes a beat after the first, and the pair is a glitch or drop SFX

### Requirement: Stamp is only for verdicts a record supports
Stamp SHALL slam onto the subject with uneven ink from a fixed noise mask, and SHALL only be used for a verdict a verified record supports (§9).

#### Scenario: A stamp for a verified verdict
- **WHEN** Stamp renders (FALSE, MYTH, CONFIRMED, 1945)
- **THEN** the ink is uneven from the fixed noise mask, and the stamped verdict has a verified record
