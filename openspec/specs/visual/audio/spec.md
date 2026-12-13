# visual/audio Specification

## Purpose

Music bed under the voice plus the bundled CC0 sound-effect pack.

## Requirements

### Requirement: Music bed ducks under spoken lines
The background music SHALL duck while a line is spoken and fade to zero over `musicFadeOutSeconds`, so it is silent by the time the outro hold starts.

#### Scenario: Ducking during a spoken line
- **WHEN** a line is being spoken
- **THEN** the music bed volume ducks under the spoken audio

#### Scenario: Silence before the outro hold
- **WHEN** the outro hold starts
- **THEN** the music bed is silent

### Requirement: Bundled SFX mirror the sfx cards
The bundled CC0 sound effects SHALL each mirror the front matter of their card in `docs/shots/sfx/<id>.md`, with gain 1.0 because every file is already normalized to about −20 LUFS.

#### Scenario: SFX entry and card
- **WHEN** an SFX id is used
- **THEN** the sound file exists in `public/sfx/` and matches its sfx card (file, seconds, gain, use)
