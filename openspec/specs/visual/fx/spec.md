# visual/fx Specification

## Purpose

Finishing effects laid over the scene — film grain, vignette and the flash cut — the last pass before a frame is finished.

## Requirements

### Requirement: Grain produces a new pattern every two frames
Grain SHALL produce a new pattern every two frames.

#### Scenario: Grain over a static frame
- **WHEN** Grain renders over a static frame
- **THEN** the grain pattern changes every two frames

### Requirement: Vignette sits above the scene and below text
Vignette SHALL darken the frame edges to pull the eye to the centre, and it SHALL be drawn above the scene but below text.

#### Scenario: Vignette with text
- **WHEN** Vignette is layered above a scene and below text
- **THEN** the frame edges are darkened and the text stays readable

### Requirement: FlashCut is a warm-white bloom over the hard cut
FlashCut SHALL be a warm-white bloom that flashes over the hard cut.

#### Scenario: A hard cut with FlashCut
- **WHEN** FlashCut is used at a hard cut
- **THEN** a warm-white bloom flashes over the cut
