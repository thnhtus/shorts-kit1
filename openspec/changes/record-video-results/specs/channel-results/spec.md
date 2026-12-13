# Spec Delta

## Purpose

The channel's own measurement loop: every posted video has one recorded set of numbers, those numbers join the video's plan so results can be grouped, the sample size is always stated, and every rule change points back to the evidence that justified it.

## ADDED Requirements

### Requirement: Each posted video has one result record

The system SHALL keep exactly one record per posted video, holding the measured numbers, the platform, the posting and measuring dates, and how the numbers were obtained.

#### Scenario: A video is posted
- **WHEN** a video has been published and its numbers are known
- **THEN** a record exists for it naming the platform, the dates, the views, and at least one quality measure (watch time, retention or engagement)

#### Scenario: The numbers were not entered by hand
- **WHEN** a record is created or updated without a human supplying the figures
- **THEN** validation fails, because the kit never fetches platform statistics itself

#### Scenario: Two records for one video
- **WHEN** two records exist for the same video
- **THEN** validation fails and names both

#### Scenario: A record for a video the kit does not build
- **WHEN** a record names a video folder that does not exist
- **THEN** validation reports it, and the record must be marked as external with a reason

### Requirement: Results join the video's plan

Each record SHALL be joined with the plan of its video (storytelling flow, visual types, mode, final duration) so results can be grouped without re-reading the script.

#### Scenario: Report by flow
- **WHEN** the results report runs
- **THEN** it groups records by storytelling flow, by visual type and by mode, and prints the number of videos in each group next to the aggregate

#### Scenario: A record whose video was edited
- **WHEN** a video's plan changed after the record was entered
- **THEN** the report marks the record as stale (planned after measured) instead of silently regrouping it

### Requirement: A small sample is never presented as a conclusion

The report SHALL refuse to state an aggregate for a group whose size is below the configured minimum, and SHALL say how many more videos are needed.

#### Scenario: Two videos in a flow
- **WHEN** a flow has fewer records than the minimum sample size
- **THEN** the report prints the individual records and the words "not enough data", with no average

#### Scenario: Enough videos in a flow
- **WHEN** a flow reaches the minimum sample size
- **THEN** the report prints the aggregate together with the sample size

### Requirement: Lessons are linked to their evidence

Every lesson file SHALL carry structured front matter naming the videos it rests on and the rules it changed, every cited video the kit built SHALL have a result record, and every cited rule SHALL exist. A lesson may also rest on videos the kit did not build; those SHALL be declared as external instead of being treated as kit videos.

#### Scenario: A lesson cites a missing record
- **WHEN** a lesson names a video the kit builds and that video has no result record
- **THEN** validation fails and names the lesson and the video

#### Scenario: A lesson rests on videos the kit did not build
- **WHEN** a lesson names videos from another channel or an earlier account
- **THEN** they are declared as external in the lesson front matter, validation does not require a record for them, and the report still shows them as evidence the lesson rests on

#### Scenario: A lesson cites a rule that does not exist
- **WHEN** a lesson names a rule section or threshold key that is not in the rulebook
- **THEN** validation fails and names the lesson and the rule

### Requirement: A rule change points at its evidence

Each entry in the change log of the rules file SHALL name either the lesson or the measurement that justified it, or state explicitly that the change is a taste decision.

#### Scenario: A change log entry with no evidence
- **WHEN** a change log entry names neither a lesson, nor a measurement, nor a taste decision
- **THEN** the results check warns, naming the entry
