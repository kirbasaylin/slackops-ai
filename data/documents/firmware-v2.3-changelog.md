# Firmware v2.3 Changelog

Owner: Maya Chen, Firmware Engineering
Release date: 2026-06-21

## Release Intent

Firmware v2.3 improves stall detection, adds telemetry compression for motor controller health packets, and introduces board-aware calibration for current-sense revisions.

## Changes

- Reduced motor phase-current debounce from 6 ms to 2 ms for faster stall detection.
- Added board revision detection for CSB-10 and CSB-11 using EEPROM metadata.
- Added compressed `motor_health_v4` telemetry payload.
- Changed watchdog reset reason mapping to distinguish brownout, safety interlock, and bootloader timeout.
- Added CLI command `motor diag current-window` for controls debugging.

## Known Issues

On CSB-11 hardware, the 2 ms debounce window can be too short during high ripple load transitions. This is tracked as MC-417 and patched in v2.3.1-rc2.

## Rollout

Do not deploy v2.3 to pilot robots with CSB-11 unless paired with the v2.3.1-rc2 hotfix. Robots with CSB-10 may continue using v2.3 after thermal regression passes.
