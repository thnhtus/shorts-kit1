# Spec Delta

## Purpose

Where every picture came from is recorded and checkable, generated imagery has stated limits on what it may represent and where it may appear, and the disclosure and credit a published video must carry are verified against the ledger instead of being retyped by hand.

## ADDED Requirements

### Requirement: Every image asset declares its origin

Every ledger source that is an image or footage asset SHALL declare its origin, and the declaration SHALL be one of captured, stock or generated.

#### Scenario: An asset without an origin
- **WHEN** an image or footage asset in the ledger has no origin
- **THEN** ledger validation fails and names the record

#### Scenario: A generated asset without its generator
- **WHEN** an asset declares itself generated
- **THEN** it also names the provider, the model and the date the output was produced, and validation fails if any is missing

#### Scenario: The declared origin must match the record
- **WHEN** an asset declared captured or stock carries a generator block, or an asset declared generated carries no generator block
- **THEN** ledger validation fails, because the record contradicts itself

### Requirement: Generated imagery has stated uses

Every generated asset SHALL declare what it is used for, chosen from a closed list, and SHALL NOT be used as evidence of a real event, person, document or headline.

#### Scenario: Generated imagery in an evidence visual type
- **WHEN** a video whose ledger cites a generated asset has a scene using an archive, news-photo or talking-head visual type
- **THEN** the check fails and names the video, the scene and the asset

#### Scenario: Generated imagery as evidence
- **WHEN** a generated asset declares no use, or declares a use that is not one of the allowed values
- **THEN** ledger validation fails and lists the allowed values

#### Scenario: An allowed use
- **WHEN** a generated asset declares a texture, background, empty-shot or illustration use in a visual type that is not an evidence type
- **THEN** no check fails

### Requirement: Generated imagery is disclosed where the platform asks

A video that uses generated imagery SHALL carry a disclosure in the hand-off, and the disclosure SHALL be present in the file that is actually posted rather than in the ledger only.

#### Scenario: Disclosure missing
- **WHEN** a video's ledger cites a generated asset and the hand-off comment file has no disclosure line
- **THEN** lint fails and says which asset triggered the requirement

#### Scenario: No generated imagery
- **WHEN** a video cites no generated asset
- **THEN** no disclosure is required and no check about it runs

### Requirement: Credit is read from the ledger, not retyped

Every asset the ledger marks as requiring attribution, and that a video cites, SHALL appear verbatim in that video's hand-off comment, and a credit for an asset the video does not cite SHALL be reported.

#### Scenario: A required credit is missing
- **WHEN** a video cites an asset whose licence requires attribution and its hand-off comment does not contain the attribution string
- **THEN** lint fails, quoting the string that must appear

#### Scenario: A credit for an unused asset
- **WHEN** the hand-off comment carries a credit for an asset the video does not cite
- **THEN** lint warns, naming the asset

### Requirement: The kit does not produce imagery itself

The pipeline SHALL NOT call an image or video generation service; every generated asset enters the kit as a file the owner obtained, with its ledger record.

#### Scenario: A generated file is added
- **WHEN** a generated image is used in a video
- **THEN** the file is supplied by the owner and recorded in the ledger, and no pipeline command contacts a generation provider
