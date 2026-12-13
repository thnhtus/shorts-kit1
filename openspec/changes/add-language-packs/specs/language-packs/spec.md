# Spec Delta

## Purpose

Each language the kit writes in is a declared data pack: the word lists a rule needs and the sentence thresholds measured for that language. Rules read the pack selected by a video's language, and a missing or unmeasured pack is stated plainly instead of being replaced by another language's rules.

## ADDED Requirements

### Requirement: Every supported language is one pack

The kit SHALL keep the language-dependent data of a language in a single declared pack, and SHALL select that pack from the language the video declares.

#### Scenario: A video declares its language
- **WHEN** a video's narration declares a language
- **THEN** every language-dependent check uses that language's pack, and no language-dependent list from another language applies

#### Scenario: A regional variant
- **WHEN** a video declares a language with a region subtag and no pack exists for the full tag
- **THEN** the pack of the base language applies, unless a pack for the full tag overrides it

#### Scenario: Reading a pack
- **WHEN** a reader opens a language pack
- **THEN** it contains the word lists and the sentence thresholds for that language, each with the reason it exists

### Requirement: Language-neutral numbers stay out of language packs

The rule file of the kit SHALL contain only numbers that do not depend on the language being written, and every language-dependent list and threshold SHALL live in a language pack.

#### Scenario: A number is added
- **WHEN** a new numeric threshold depends on the language (sentence length, dates per scene, word n-gram size)
- **THEN** it belongs to each language pack, not to the language-neutral rule file

#### Scenario: The language-neutral rule file is read
- **WHEN** `docs/soul/thresholds.json` is read
- **THEN** it contains no word list and no key whose value differs by language

### Requirement: A missing pack is an error, never a silent fallback

When a video declares a language the kit has no pack for, the check SHALL fail and name the file to create; it SHALL NOT fall back to another language's rules.

#### Scenario: An unknown language
- **WHEN** a video declares a language with no pack
- **THEN** the check fails, naming the video, the language and the expected pack path

#### Scenario: An incomplete pack
- **WHEN** a pack exists but omits a required list or threshold
- **THEN** the check fails and names the missing keys

### Requirement: An unmeasured pack says so

A pack SHALL declare whether its sentence thresholds were measured for that language, and an unmeasured pack SHALL produce a single warning pointing at the measurement method.

#### Scenario: Defaults carried over
- **WHEN** a pack exists without measured thresholds
- **THEN** the check warns once that sentence thresholds are not measured for that language and points at `docs/lessons/style-measurement.md`

#### Scenario: After measuring
- **WHEN** a pack is marked as measured
- **THEN** the warning stops, and the pack's own numbers are used

### Requirement: A new language can be scaffolded

The kit SHALL provide a command that creates a pack with every required key and the guidance needed to fill it in.

#### Scenario: Adding a language
- **WHEN** the scaffold command runs for a new language code
- **THEN** it creates the pack file with all required keys present (empty lists where content is needed), each with a short note on what to put there and how to measure the numbers

#### Scenario: The scaffolded pack is used before it is filled
- **WHEN** a video declares that language before the lists are filled
- **THEN** the check fails on the empty required lists rather than silently enforcing nothing
