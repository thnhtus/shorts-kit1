# visual/props Specification

## Purpose

Drawn props and interface pieces for illustrated scenes: speech bubbles, tick badges, browser windows, camp and flora, structures and vehicles.

## Requirements

### Requirement: Camp props draw around a point
Camp props (tents, a barricade, a fire with smoke, a flag, a sleeper's z's and a letter) SHALL draw around (x, y) and return a `<g>` for an `<svg>`; animated ones SHALL read the frame themselves, and a frozen `frame` SHALL be passed to draw the same output.

#### Scenario: A tent at a position
- **WHEN** a camp prop renders at (x, y)
- **THEN** it draws around that point as an SVG group

### Requirement: UI pieces take a progress
UI pieces (speech bubble, green tick badge, browser window) SHALL take progress `k` in 0..1, and `k <= 0` SHALL draw nothing, so a piece can be popped in on a beat.

#### Scenario: A piece popped in on a beat
- **WHEN** a UI piece has `k <= 0`
- **THEN** nothing is drawn
