# Motor Controller Failure Analysis - MC-417

Owner: Priya Nair, Controls Engineering
Last updated: 2026-07-02

## Summary

The Falcon X4 motor controller can enter a protective shutdown during aggressive yaw correction when firmware v2.3 runs with current-sense board revision CSB-11. The shutdown is caused by a mismatch between the firmware's new phase-current debounce window and the INA240 amplifier settling time on the revised board.

## Observed Symptoms

- Field logs show `MC_FAULT_PHASE_CURRENT_SPIKE` 18 to 40 milliseconds after yaw correction begins.
- The issue appears on units with PCB assembly `MCU-PWR-REV-C` and current-sense daughterboard `CSB-11`.
- The controller recovers after power cycling but fails again under high-frequency load changes.
- Benchtop reproduction requires battery simulator ripple above 240 mV peak-to-peak.

## Root Cause

Firmware v2.3 reduced the current spike debounce window from 6 ms to 2 ms to improve stall detection. CSB-11 introduced a lower-noise filter, but its amplifier output needs up to 3.4 ms to settle after PWM edge transitions. The firmware can therefore classify normal settling as a phase-current spike.

## Mitigation

Use firmware v2.3.1-rc2 or newer. It sets the debounce window to 4 ms on CSB-11 and keeps the 2 ms path for CSB-10. Hardware does not need to be reworked.

## Validation

Validation is blocked until the firmware validation owner confirms the 12-hour thermal sweep. The test report should include yaw step response, battery ripple injection, and phase-current traces.

## Sources

- Test report TR-88
- Firmware changelog v2.3.1-rc2
- Hardware ECO ECO-MC-29
