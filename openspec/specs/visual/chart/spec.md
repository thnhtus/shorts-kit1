# visual/chart Specification

## Purpose

Charts that stay true to scale: comparison bars, odometers, progress rings and unit grids, so a number on the frame means what it says.

## Requirements

### Requirement: CompareBars are measured from zero
CompareBars SHALL measure every bar from zero against the largest value; there is no axis-cropping that makes a bar look bigger.

#### Scenario: CompareBars with values 1, 2, 4
- **WHEN** CompareBars renders values 1, 2 and 4
- **THEN** each bar's length is proportional to its value relative to the largest value

### Requirement: One ring, one share
ProgressRing SHALL show one share as one ring; two shares that add to 100 are one ring, not two.

#### Scenario: Two shares of 30 and 70
- **WHEN** ProgressRing renders shares of 30 and 70
- **THEN** a single ring fills to 100

### Requirement: Odometer digit rolls
Odometer SHALL roll digits like an odometer, each digit rolling with the ones below it; a count that starts at zero uses BigCount instead.

#### Scenario: A count from zero
- **WHEN** a count starts at zero
- **THEN** BigCount is simpler and is used instead of Odometer
