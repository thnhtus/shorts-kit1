# visual/style Specification

## Purpose

The style layer: one art direction per video, holding the palette, the caption skin and the stage so a short reads as one world.

## Requirements

### Requirement: A style is tokens plus the required skins
A style SHALL be tokens plus the palette (the roles scenes already read), the caption skin (stroke weight, case, size) and the stage skin (the backdrop under scenes that do not fill the frame).

#### Scenario: A video names its style
- **WHEN** a video names its style in `narration.json` (or `video.json` for a voiceless promo)
- **THEN** that style supplies the palette, caption and stage skins
