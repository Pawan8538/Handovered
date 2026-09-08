# Suggested Frontend File Structure

```text
src/
  app/
    App.tsx
  components/
    header/
    uav/Uav2DView.tsx
    uav/UavControls.tsx
    engine/EngineScene.tsx
    engine/EngineModel.tsx
    engine/EngineHotspots.tsx
    engine/EngineModeToggle.tsx
    health/HealthSummary.tsx
    health/SubsystemHealth.tsx
    telemetry/TelemetryPanel.tsx
    telemetry/TelemetryChart.tsx
    diagnosis/DiagnosisCard.tsx
    diagnosis/FaultLab.tsx
    intervention/WhatIfPanel.tsx
    intervention/RecommendationCard.tsx
    intervention/ComparisonTable.tsx
  state/twinStore.ts
  simulation/telemetrySimulator.ts
  simulation/faultScenarios.ts
  simulation/interventionSimulator.ts
  simulation/recommendationEngine.ts
  data/engineComponentMap.ts
  data/demoScenarios.ts
  styles/globals.css
```

Keep 3D rendering separate from health/business logic: `simulation/state -> component props -> visual state`.
