# visual/frame Specification

## Purpose

Frame-level building blocks: platform safe zones and stage/HUD pieces.

## Requirements

### Requirement: Safe zones come from thresholds.json
SafeZones SHALL compute platform safe zones on a 1080×1920 frame from `thresholds.json`: the top band is `y < SAFE_TOP`, the bottom band is `y > SAFE_BOTTOM`, and the right rail starts at `x > SAFE_RIGHT_X` from `y = SAFE_RIGHT_FROM_Y`, because one file is posted to all platforms.

#### Scenario: Safe zone on a 1080×1920 frame
- **WHEN** SafeZones computes the zones for a 1080×1920 frame
- **THEN** the top, bottom and right-rail bands match the threshold values

### Requirement: Watermark renders after the scene sequences
Watermark SHALL render after the scene sequences so the scenes do not paint over it, and it SHALL be placed inside the safe area.

#### Scenario: Watermark over a scene
- **WHEN** Watermark is drawn over a scene sequence
- **THEN** the watermark still shows, inside the safe area
