# visual/figures Specification

## Purpose

Figures built from SVG shapes on a skeleton for land scenes.

## Requirements

### Requirement: Figure legs follow a gait cycle
Figure SHALL draw legs from a gait cycle (a stance phase where the ankle is planted and a swing phase where the leg is lifted), with knees from two-bone IK so they bend forward.

#### Scenario: A walking figure
- **WHEN** Figure renders walking
- **THEN** each leg has a stance phase with the foot planted and a swing phase with the leg lifted, and the knees bend forward

### Requirement: Figure origin and flip
Figure SHALL place its origin at the ground point between the feet and `flip` SHALL face the figure left.

#### Scenario: Flipped figure
- **WHEN** Figure is rendered with `flip`
- **THEN** the figure faces left
