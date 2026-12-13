# visual/motion Specification

## Purpose

Camera moves and motion primitives shared by every scene: push, pan, handheld shake, isometric moves, page cam and the vertical ticker.

## Requirements

### Requirement: Camera zoom is clamped
Camera zoom SHALL be clamped to a minimum of 1 so the world's edge never shows.

#### Scenario: Zoom beyond the frame
- **WHEN** Camera zoom exceeds the frame
- **THEN** the zoom clamps to 1 minimum

### Requirement: Handheld drift is deterministic
handheld SHALL produce deterministic hand-held camera noise via layered sines at incommensurate frequencies, with amplitude in world units.

#### Scenario: Handheld shake
- **WHEN** handheld noise is applied
- **THEN** the drift is deterministic (the same frame always yields the same output) and reads as organic drift

### Requirement: Iso has no perspective above the plane
The isometric plane SHALL use CSS 3D with no `perspective` anywhere above it, so parallel edges stay parallel.

#### Scenario: An isometric pile
- **WHEN** an isometric plane renders
- **THEN** parallel edges of the plane stay parallel
