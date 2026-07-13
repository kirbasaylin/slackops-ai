# Autonomy Software Architecture

Owner: Samir Patel, Platform Engineering
Last updated: 2026-06-17

## Overview

AeroTech Robotics uses a layered autonomy stack for Falcon X4: perception, planning, control, safety supervision, and fleet telemetry. Services communicate through a typed event bus with protobuf schemas stored in the `aerotech-proto` repository.

## Runtime Services

- `perception-fusion` merges camera, lidar, and IMU streams.
- `path-planner` computes local trajectories and publishes `TrajectoryPlan`.
- `motor-control-bridge` translates control outputs into motor controller commands.
- `safety-supervisor` enforces geofence, thermal, power, and collision constraints.
- `telemetry-uplink` compresses and uploads health packets.

## Operational Notes

Motor controller fault telemetry is routed from `motor-control-bridge` to `telemetry-uplink` every 500 ms. When `MC_FAULT_PHASE_CURRENT_SPIKE` appears, the safety supervisor de-rates motor output and posts a diagnostic event.

## Current Risk

The most important integration risk is mismatch between firmware health packet schemas and dashboard parsers. Platform owns schema compatibility checks before release branch cut.
