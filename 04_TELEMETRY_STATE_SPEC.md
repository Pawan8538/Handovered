# Telemetry and State Specification — Prototype

Use a **local deterministic simulation loop** for the frontend prototype. No real backend is required initially.

## Inputs / context
- altitude_ft
- ambient_temp_c
- throttle_pct
- airspeed_kt
- engine_load_pct

## Engine values
- rpm
- power_kw
- torque_nm
- fuel_flow_lph
- boost_bar
- cht_c[4]
- egt_c[4]
- oil_pressure_bar
- oil_temp_c
- vibration_rms
- vibration_x/y/z
- battery_v
- alternator_v
- injection_timing_deg

## Derived values
- overall_health_pct
- thermal_margin_c
- degradation_rate_pct_hr
- rul_lower_hr / rul_upper_hr
- fault_type
- fault_confidence_pct
- recommendation
- mission_completion_probability_pct
- data_confidence_pct

## Physics residual display
`residual = observed - expected`

Example display: CHT3 actual 191, expected 176, residual +15. Treat these as demo values until backed by a validated model.

## Update strategy
- Simulate at ~20–30 Hz.
- Keep high-frequency state local to relevant components.
- Avoid rerendering the full React tree each tick.
- Batch/downsample chart history.
- Keep scenario trajectories deterministic for reproducible SIH demos.
