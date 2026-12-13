# visual/three Specification

## Purpose

The Three.js shot kit: 3D scenes with deterministic camera rigs, lighting and path cameras, so a rendered shot repeats frame for frame.

## Requirements

### Requirement: Shot3D wraps a shot with shared 3D finishing
Shot3D SHALL wrap a ThreeCanvas sized to the running composition with the shared lighting, sky dome and fog, a camera driven by a rig, and a CSS finish; DOM overlays (Callout3D, chips) SHALL be placed AFTER it and given the same rig.

#### Scenario: One 3D shot in a sequence
- **WHEN** Shot3D renders inside a sequence
- **THEN** the canvas is sized to the composition, the camera pose follows the rig, and the CSS finish is applied

### Requirement: Camera path rigs are pure functions of the frame
A camera path rig SHALL be a pure function of the frame number; the rig MUST NOT use `useFrame`, `clock` or `requestAnimationFrame`.

#### Scenario: A rig evaluated at frame N
- **WHEN** a rig is evaluated at frame N
- **THEN** the pose depends only on N
