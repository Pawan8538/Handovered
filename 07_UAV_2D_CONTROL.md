# 2D UAV Control — Prototype

## Purpose
The UAV is contextual. The engine remains the hero.

## UI
Small 2D aircraft/route panel with altitude, speed, heading, throttle, phase and a simple route line.

## Controls
Minimum: ALT +/-, THROTTLE +/-, LEFT, RIGHT. Optional presets: Climb, Cruise, Loiter, Descend, Return to Base.

## Coupling
UAV controls change engine context. Example: altitude increase -> atmospheric context changes -> engine state changes.

Use simple deterministic formulas in the frontend; do not claim this is a validated flight-dynamics model.

## Future
Add 3D terrain/UAV only after the engine health loop is stable.
