# Implementation Plan

## Phase 0 — Shell
React + TypeScript + Vite, dark technical theme, dashboard layout.

## Phase 1 — 3D proof
Load Rotax_915.FBX, orbit/zoom/pan, lighting, loading/error states, inspect object names.

## Phase 2 — Component interaction
Hover/click, labels, health overlay, diagnostic opacity mode.

## Phase 3 — Telemetry simulator
Deterministic 20–30 Hz local simulation, cards, charts, overall/subsystem health.

## Phase 4 — Fault Lab
Cooling, injector, oil, turbo, sensor fault; each must change multiple related signals.

## Phase 5 — Predictive layer
Health trend, degradation rate, RUL proxy, confidence, failure-risk card.

## Phase 6 — Prescriptive layer
Candidate actions, what-if simulations, comparison table, best-action ranking, quantified benefit.

## Phase 7 — 2D UAV
UAV panel and controls coupled to engine context.

## Phase 8 — Demo polish
Replay/reset, scenario labels, performance panel, responsive layout, error handling, asset/license notes.

## Phase 9 — Future backend
Physics model, EKF/UKF, ML, real RUL, CAN/SocketCAN, edge deployment.
