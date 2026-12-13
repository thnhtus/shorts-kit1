# visual/nature Specification

## Purpose

The illustrated world: sky, sea, land, sun, moon, stars, clouds, rain, birds and grass, one palette-driven set of primitives for drawn scenes.

## Requirements

### Requirement: Sky and Land resolve from presets
Sky SHALL resolve a sky preset (or a custom preset) to colours, and Land SHALL be the land version of Sky + Sea, adding a `treeLine` band and a `marsh` strip of still water below the horizon.

#### Scenario: A land scene with sky preset
- **WHEN** Land renders with a sky preset
- **THEN** it uses the sky preset colours plus the treeLine and marsh features

### Requirement: Sun, Moon, Stars, Clouds and Rain follow the sky preset
Sun SHALL be clipped at the horizon so a setting sun sinks behind the sea, Moon SHALL pair with Stars, Clouds SHALL be smaller and slower than the horizon (parallax) with colours following the sky preset, Rain SHALL use `heavy` for a storm and fade with `on`, and Glitter SHALL be a light path on the water under the sun or moon.

#### Scenario: Dusk
- **WHEN** dusk turns to night
- **THEN** Stars fade with `on`
