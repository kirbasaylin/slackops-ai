# Latest PCB Design Index

Owner: Lucas Romero, Electrical Engineering
Last updated: 2026-06-28

## Authoritative Location

The latest production candidate PCB package for the Falcon X4 motor controller is `AeroDrive/MCU-PWR/REV-C/release-candidate-3`. The package contains Altium source, Gerbers, BOM, pick-and-place files, impedance notes, and the manufacturing readiness checklist.

## Revision Status

`MCU-PWR-REV-C` is the current production candidate. `REV-B` remains the service baseline for deployed prototypes. `REV-D` is a research branch and must not be used for supplier quotes.

## Major Changes From REV-B

- Added CSB-11 current-sense daughterboard header.
- Re-routed phase-current sense traces with 90 ohm differential impedance target.
- Replaced connector J14 with locking Molex 203456-0410.
- Added thermal vias below the gate driver and widened VMOT pours.

## Design Review Notes

The electrical team approved release-candidate-3 for pilot build after the EMC note was updated. Mechanical still needs to confirm enclosure clearance around J14 before mass production.

## Access

SlackOps AI demo source path: `data/documents/latest-pcb-design.md`. In production this citation would point to Google Drive, GitHub, Confluence, or Slack Real-Time Search results.
