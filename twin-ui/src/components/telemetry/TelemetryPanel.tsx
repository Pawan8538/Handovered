import React from 'react'
import TelemetryCard from './TelemetryCard'
import TelemetryChart from './TelemetryChart'
import { useTwinStore, selectHealthLevel } from '../../state/twinStore'

const TelemetryPanel: React.FC = () => {
  const telemetry = useTwinStore(state => state.telemetry)

  const getStatus = (val: number, warnThresh: number, critThresh: number, isHigherWorse: boolean = true) => {
    if (isHigherWorse) {
      if (val >= critThresh) return 'crit'
      if (val >= warnThresh) return 'warn'
      return 'ok'
    } else {
      if (val <= critThresh) return 'crit'
      if (val <= warnThresh) return 'warn'
      return 'ok'
    }
  }

  const maxCht = Math.max(...telemetry.cht_c)

  return (
    <div className="w-full h-full flex flex-col p-4 space-y-4">
      {/* Top Row: Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        <TelemetryCard 
          label="Engine RPM" 
          value={telemetry.rpm} 
          unit="RPM" 
          status={getStatus(telemetry.rpm, 5500, 5800)}
        />
        <TelemetryCard 
          label="Power" 
          value={telemetry.power_kw} 
          unit="kW" 
        />
        <TelemetryCard 
          label="Fuel Flow" 
          value={telemetry.fuel_flow_lph} 
          unit="l/h" 
        />
        <TelemetryCard 
          label="Boost" 
          value={telemetry.boost_bar} 
          unit="Bar" 
          status={getStatus(telemetry.boost_bar, 1.5, 1.6)}
        />
        <TelemetryCard 
          label="Max CHT" 
          value={maxCht} 
          unit="°C" 
          status={getStatus(maxCht, 185, 200)}
        />
        <TelemetryCard 
          label="Oil Press" 
          value={telemetry.oil_pressure_bar} 
          unit="Bar" 
          status={getStatus(telemetry.oil_pressure_bar, 2.0, 1.0, false)}
        />
        <TelemetryCard 
          label="Oil Temp" 
          value={telemetry.oil_temp_c} 
          unit="°C" 
          status={getStatus(telemetry.oil_temp_c, 110, 130)}
        />
        <TelemetryCard 
          label="Vibration" 
          value={telemetry.vibration_rms} 
          unit="RMS g" 
          status={getStatus(telemetry.vibration_rms, 0.4, 0.6)}
        />
      </div>

      {/* Bottom Row: Charts */}
      <div className="flex-1 min-h-[120px]">
        <TelemetryChart />
      </div>
    </div>
  )
}

export default TelemetryPanel
