# Release Readiness Meeting Notes - Falcon X4

Date: 2026-06-30
Facilitator: Jordan Lee

## Decisions

- Ship firmware v2.3.1-rc2 to the pilot test lane after thermal sweep passes.
- Keep `MCU-PWR-REV-C release-candidate-3` as the PCB baseline.
- Do not quote suppliers from REV-D until electrical review completes.

## Open Questions

- Who is the single accountable owner for firmware validation sign-off?
- Can mechanical confirm J14 enclosure clearance before Friday?
- Should dashboard parsers accept both `motor_health_v3` and `motor_health_v4` during staged rollout?

## Actions

- Maya Chen to confirm firmware patch behavior on CSB-11.
- Elena Brooks to run the 12-hour thermal sweep after owner confirmation.
- Lucas Romero to upload updated PCB manufacturing notes.
- Samir Patel to verify telemetry schema compatibility.
