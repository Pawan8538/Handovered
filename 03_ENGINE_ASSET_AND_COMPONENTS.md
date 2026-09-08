# Engine Asset and Component Plan

## Asset
Prototype asset: `Rotax_915.FBX`

The inspected model tree includes named objects such as:
- Main_engine
- Intercooler
- Oil_tank
- Tranny
- Overboost_valve
- Magnetovalve
- ECU
- Ambient_sensor
- Air_baffles
- other objects

## Prototype behavior
Named meshes can potentially be hovered, clicked, outlined, hidden/shown, and assigned warning/critical states.

### Limitation
Do not assume the main engine mesh is internally separated into individual cylinders, pistons or crankshaft until verified programmatically.

If a required component is not separately addressable, use a clean hotspot/callout overlay rather than blocking the prototype.

## Suggested visual mapping
| System | Candidate target | Visual |
|---|---|---|
| Cooling | Intercooler / related mesh | warning glow |
| Lubrication | Oil_tank / oil-system mesh | warning glow |
| Turbo/boost | Overboost_valve / related mesh | warning glow |
| Transmission | Tranny | warning glow |
| Controls | ECU / Magnetovalve | warning glow |
| Ambient sensing | Ambient_sensor | sensor marker |
| Whole engine | Main_engine | overall outline |
