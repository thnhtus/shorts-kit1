# Spec Delta

## Purpose

One machine-checkable verdict per video: the kit computes what is wrong with a video in a single place, exposes it to the CLI, the dashboard and CI unchanged, validates every input file it reads, and keeps every number in `docs/soul/thresholds.json` backed by a check.

## ADDED Requirements

### Requirement: One check engine produces the verdict

The system SHALL compute a video's check results in exactly one place, and the lint CLI and the preview dashboard SHALL both display those results without re-deriving them. Each check SHALL declare the stage at which it can be evaluated: before rendering, or after the encoded artefacts exist.

#### Scenario: The same video seen two ways
- **WHEN** `bun run lint <id>` and `bun run preview` are asked about the same video and the same files on disk
- **THEN** both report the same set of checks, with the same level and the same rule for each

#### Scenario: A rule is added
- **WHEN** a check is added to the engine
- **THEN** it appears in the lint output and in the dashboard with no change to `scripts/preview.ts`'s step logic

#### Scenario: A check that needs the encoded file
- **WHEN** a check measures loudness or true peak, which only exist after encoding
- **THEN** it is declared as a post-encode check, it does not run before the file exists, and its absence before encoding is reported neither as a failure nor as a missing result

#### Scenario: A step whose evidence is a file
- **WHEN** a pipeline step's evidence is an artefact on disk (a render, an upload file, a still, the hand-off files)
- **THEN** the dashboard evaluates that step from the file itself and does not mark it unresolved merely because no check produced a result for it

### Requirement: Results are machine-readable and cover every video

`bun run lint` SHALL be able to print a single JSON document describing the results, SHALL be able to evaluate every video in one run, SHALL be able to filter by level, and SHALL signal the outcome through its exit code. The human summary line it prints today SHALL keep its shape, because another tool parses it.

#### Scenario: JSON output
- **WHEN** `bun run lint <id> --json` runs
- **THEN** it prints one JSON object with the video id, the error and warning counts, and a `results` array whose entries carry `code`, `level`, `stage`, `message` and `rule`, and nothing else on stdout

#### Scenario: Filtering by level
- **WHEN** `bun run lint <id> --level error` runs
- **THEN** only error-level results are printed and the exit code still reflects the whole run

#### Scenario: The summary line another tool reads
- **WHEN** a human-readable run finishes
- **THEN** it still prints a line of the form `lint <id>: N errors, M warnings`, so a caller parsing that line keeps working

#### Scenario: All videos
- **WHEN** `bun run lint --all` runs
- **THEN** it evaluates every video folder that is a real video (template and reference folders excluded), prints one summary line per video plus an aggregate, and exits non-zero if any single video has an error

#### Scenario: Exit codes
- **WHEN** a lint run finds no error
- **THEN** it exits 0; **WHEN** it finds at least one error it exits 1, whether it ran for one video or for all

### Requirement: Every input file is validated before use

The system SHALL validate `narration.json`, `promo.json`, `storyboard.json` and the fact ledger before using them, and SHALL report a violation as an error naming the file and the field.

#### Scenario: A missing required field
- **WHEN** a `narration.json` line has no `text`, or a `video.json` names an unknown `format`
- **THEN** the run reports an error that names the file and the field, and does not crash with a stack trace

#### Scenario: A renamed or retyped field
- **WHEN** a file carries an unknown top-level field or a value of the wrong type where the kit reads it
- **THEN** the run reports the field path, so a hand edit is found before it reaches a scene

#### Scenario: A file the kit itself writes
- **WHEN** the generated voice file is read
- **THEN** the fields the kit consumes from it are validated, and unknown extra fields are tolerated, because the kit wrote the file and a re-run of TTS may add fields

### Requirement: Every threshold in the rules file is enforced by a check

Every entry of `docs/soul/thresholds.json` SHALL be read by at least one check; a number that cannot be checked automatically SHALL live in the prose of its rule, not in the machine-readable file.

#### Scenario: A dead key is introduced
- **WHEN** a key exists in `docs/soul/thresholds.json` and no script or component reads it
- **THEN** `bun run check` fails and names the key

#### Scenario: Reading hold
- **WHEN** a storyboard shot declares a frame the viewer must read (one image, a comparison pair, a table or timeline) and the shot ends sooner than the `readingHoldSeconds` value for that kind
- **THEN** lint warns, naming the shot, its duration and the threshold

#### Scenario: Hand-off text limits
- **WHEN** `out/<id>/caption.txt` exists and its first line exceeds `descriptionFirstLineMaxChars`, or the file exceeds `descriptionMaxChars`
- **THEN** lint reports an error naming the file, the length and the threshold

### Requirement: Each result names the rule it enforces

Every check result SHALL carry the rule it enforces, and a result without a rule SHALL be treated as a defect in the kit rather than as a result.

#### Scenario: Reading a result
- **WHEN** a result is printed by the CLI or shown in the dashboard
- **THEN** it names the rules section and, when the rule is numeric, the `thresholds.json` key that produced it

#### Scenario: A check that forgets its rule
- **WHEN** a check emits a result without a rule
- **THEN** the project check fails and names the check, so the rule cannot quietly become unreadable
