# Spec Delta

## Purpose

A fresh clone can prove it works: the kit reports which outside tools it needs and which are optional, runs one smoke build of a real video through the real pipeline commands, and runs both checks automatically on every change.

## ADDED Requirements

### Requirement: The environment check separates required from optional

The kit SHALL provide a command that inspects the machine it runs on and reports, for every outside dependency the pipeline uses, whether it is present, missing, or optional, together with the version when it can be read.

#### Scenario: A required tool is missing
- **WHEN** a required tool such as ffmpeg is not on the path
- **THEN** the check exits non-zero and names the tool, why the pipeline needs it, and how to install it

#### Scenario: Only optional tools are missing
- **WHEN** every required tool is present and only optional ones (an API-key engine, a Whisper model, blender) are missing
- **THEN** the check exits zero, lists the optional gaps, and names which pipeline steps each gap disables

#### Scenario: Machine-readable environment report
- **WHEN** the check runs with its JSON flag
- **THEN** it prints one JSON document listing each dependency with its status, version and whether it is required

### Requirement: One smoke build exercises the real pipeline

The kit SHALL provide a smoke command that builds a sample video by running the pipeline commands in order, in a fast form and a full form, and that fails naming the step that failed.

#### Scenario: Fast smoke
- **WHEN** the fast smoke runs
- **THEN** it produces the voice, passes lint, and writes at least one still for the sample video, and reports each step as it goes

#### Scenario: Full smoke
- **WHEN** the full smoke runs
- **THEN** it additionally produces the render, the loudness-normalised file and the upload file, and verifies each with ffprobe against the documented specs (resolution, pixel format, colour tags, sample rate)

#### Scenario: A step fails
- **WHEN** any step of the smoke fails
- **THEN** the command stops at that step, exits non-zero, and prints the step name and the command it ran

### Requirement: The voice engine can be overridden for one run

The text-to-speech command SHALL accept an engine override for a single run, SHALL record the override in the generated voice file, and SHALL make the override visible instead of treating the video as stale.

#### Scenario: A machine without the default engine
- **WHEN** a video's narration names an engine the machine cannot run and the command supplies another engine
- **THEN** the voice is generated with the supplied engine and the run succeeds

#### Scenario: The override is visible
- **WHEN** a voice file was generated with an override
- **THEN** the lint and the dashboard report the override as a warning that names both engines, and do not report the voice as stale

### Requirement: Every change is checked automatically

The repository SHALL run the project check and the fast smoke automatically for every push and pull request, without requiring repository secrets.

#### Scenario: A pull request breaks the types
- **WHEN** a pull request leaves a type error, a broken card or a failing project check
- **THEN** CI fails and the failing job names the step that failed

#### Scenario: Default CI needs no secrets
- **WHEN** CI runs on a fork or on a machine with no API keys configured
- **THEN** every default job still runs to completion

#### Scenario: A job that needs a key is opt-in
- **WHEN** a workflow needs an API key to run
- **THEN** it is triggered manually and never runs on a pull request from a fork
