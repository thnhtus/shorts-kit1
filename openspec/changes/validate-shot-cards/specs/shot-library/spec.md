# Spec Delta

## Purpose

The shot library: every motion card in `docs/shots/` carries machine-checkable front matter, the library has an index that cannot go stale, the share of cards with a rendered demo is measurable, and a storyboard shot must have room for the card it names.

## ADDED Requirements

### Requirement: Every card carries checkable front matter

Every card file under `docs/shots/` (except the index and the sizing reference) SHALL carry front matter whose required fields are present and well typed, and its `name` SHALL be unique across the library and equal to its file name.

#### Scenario: A card is added without front matter
- **WHEN** a markdown file is added under `docs/shots/` with no front matter block
- **THEN** validation fails, naming the file and the missing fields

#### Scenario: Name and file disagree
- **WHEN** a card's `name` differs from its file name, or two cards in different folders share a `name`
- **THEN** validation fails and names both files

#### Scenario: Prose where a machine value is required
- **WHEN** `energy` is not one of the allowed values, or `seconds` is not a positive number
- **THEN** validation fails and shows the offending value next to the allowed form

#### Scenario: Sound cards keep their own contract
- **WHEN** a card declares itself a sound card
- **THEN** the sound-card fields stay required and keep being checked against the bundled pack, and the general card check does not re-check them

### Requirement: The library index cannot go stale

`docs/shots/README.md` SHALL be generated from the card front matter and SHALL be verified as current by the project check, so the index and the cards cannot disagree.

#### Scenario: A card is edited
- **WHEN** a card's summary, energy, length or demo coverage changes and the index is not regenerated
- **THEN** `bun run check` fails and asks for the index to be regenerated

#### Scenario: Reading the index
- **WHEN** a reader opens `docs/shots/README.md`
- **THEN** it lists every card by group with its one-line summary, energy, length and whether it has a rendered demo

### Requirement: Card-to-demo coverage is reported

The system SHALL report which cards have a rendered demo in the gallery and which do not, as information rather than as a failure.

#### Scenario: Coverage report
- **WHEN** the coverage report runs
- **THEN** it prints the number of cards with a demo, the number without, and the list of cards without a demo grouped by folder

#### Scenario: A demo points at nothing
- **WHEN** a gallery demo declares a card id or a shared component path that does not exist
- **THEN** validation fails and names the demo and the missing target

### Requirement: A shot must leave room for its card

A storyboard shot that names a card SHALL be at least as long as the card's declared duration; a shorter shot SHALL produce a warning that names both durations.

#### Scenario: Card longer than the shot
- **WHEN** a shot names a card declaring 6.0 s and the shot lasts 3.2 s
- **THEN** lint warns, naming the shot, the card, both durations and the card document

#### Scenario: Card fits the shot
- **WHEN** the shot is at least as long as the card
- **THEN** no warning is produced for duration
