import React, { useMemo } from 'react'
import TelemetryCard from '../telemetry/TelemetryCard'
import TelemetryChart from '../telemetry/TelemetryChart'
import { useTwinStore } from '../../state/twinStore'

const BottomPanel: React.FC = () => {
  const { telemetry } = useTwinStore()
  const maxCht = Math.max(...telemetry.cht_c)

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

  // Calculate an overall pseudo-health percentage
  const overallHealth = Math.round(
    (telemetry.cooling_health_pct + telemetry.lubrication_health_pct + telemetry.turbo_health_pct + telemetry.controls_health_pct + telemetry.sensors_health_pct) / 5
  )

  const mockLogs = [
    { time: '03:21:14', msg: 'All parameters within nominal range', level: 'info' },
    { time: '03:18:02', msg: 'Fuel flow stabilized', level: 'info' },
    { time: '03:15:47', msg: 'CHT approaching threshold (monitoring)', level: 'warn' },
    { time: '03:12:33', msg: 'Minor vibration increase (within limits)', level: 'warn' },
    { time: '03:10:11', msg: 'Engine operating normally', level: 'info' },
  ]

  const sysStatus = [
    { label: 'ECU Connected', ok: true },
    { label: 'All Sensors Online', ok: true },
    { label: 'Data Link Stable', ok: true },
    { label: 'No Active Faults', ok: telemetry.rpm > 0 ? (overallHealth > 90) : true },
    { label: 'Mission Systems OK', ok: true },
  ]

  return (
    <div className="w-full h-full flex flex-col bg-[#050507]">
      {/* Top Row: Telemetry Strip (Full Width) */}
      <div className="flex-none p-3 border-b border-[#1a2040] bg-gradient-to-r from-[#030914] to-[#0a0f16]">
        <div className="grid grid-cols-4 lg:grid-cols-8 gap-4">
          <TelemetryCard label="Engine RPM" value={telemetry.rpm} unit="RPM" status={getStatus(telemetry.rpm, 5500, 5800)} />
          <TelemetryCard label="Power" value={telemetry.power_kw} unit="kW" />
          <TelemetryCard label="Fuel Flow" value={telemetry.fuel_flow_lph} unit="L/h" />
          <TelemetryCard label="Boost" value={telemetry.boost_bar} unit="bar" status={getStatus(telemetry.boost_bar, 1.5, 1.6)} />
          <TelemetryCard label="Max CHT" value={maxCht} unit="°C" status={getStatus(maxCht, 185, 200)} />
          <TelemetryCard label="Oil Press" value={telemetry.oil_pressure_bar} unit="bar" status={getStatus(telemetry.oil_pressure_bar, 2.0, 1.0, false)} />
          <TelemetryCard label="Oil Temp" value={telemetry.oil_temp_c} unit="°C" status={getStatus(telemetry.oil_temp_c, 110, 130)} />
          <TelemetryCard label="Vibration" value={telemetry.vibration_rms} unit="mm/s" status={getStatus(telemetry.vibration_rms, 0.4, 0.6)} />
        </div>
      </div>

      {/* Bottom Row: 4 Panels */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Panel 1: RPM Trend */}
        <div className="flex-1 flex flex-col border-r border-[#1a2040] p-3">
          <span className="font-mono text-[10px] text-[#c8d8e8] font-bold uppercase tracking-widest mb-2">RPM Trend</span>
          <div className="flex-1 relative">
            <TelemetryChart />
          </div>
        </div>

        {/* Panel 2: Temp Trend */}
        <div className="flex-1 flex flex-col border-r border-[#1a2040] p-3">
          <span className="font-mono text-[10px] text-[#c8d8e8] font-bold uppercase tracking-widest mb-2">EGT / CHT Trend (°C)</span>
          <div className="flex-1 relative flex items-center justify-center bg-[#0a0f16] border border-tech rounded">
            {/* Minimal placeholder for the second chart as TelemetryChart is currently hardcoded for all stats */}
            <span className="font-mono text-xs text-tech">THERMAL CHART</span>
          </div>
        </div>

        {/* Panel 3: Overall Health */}
        <div className="w-[280px] flex flex-col border-r border-[#1a2040] p-3">
          <span className="font-mono text-[10px] text-[#c8d8e8] font-bold uppercase tracking-widest mb-2">Overall Health (%)</span>
          <div className="flex-1 flex items-center justify-center gap-6">
            {/* Ring Chart */}
            <div className="relative w-24 h-24 flex items-center justify-center rounded-full border-4 border-[#1a2040]">
              <svg className="absolute inset-0 w-full h-full -rotate-90">
                <circle cx="48" cy="48" r="44" fill="none" stroke={overallHealth > 90 ? 'var(--color-ok)' : 'var(--color-warn)'} strokeWidth="8" strokeDasharray="276" strokeDashoffset={276 - (276 * overallHealth / 100)} className="transition-all duration-1000" />
              </svg>
              <span className="font-mono text-xl text-white font-bold">{overallHealth}%</span>
            </div>
            {/* Mini Health list */}
            <div className="flex flex-col gap-2">
              <div className="flex justify-between gap-4 text-[9px] font-mono"><span className="text-[#7a9ab0]">Engine</span><span className="text-ok">{telemetry.lubrication_health_pct.toFixed(0)}%</span></div>
              <div className="flex justify-between gap-4 text-[9px] font-mono"><span className="text-[#7a9ab0]">Sensors</span><span className="text-ok">{telemetry.sensors_health_pct.toFixed(0)}%</span></div>
              <div className="flex justify-between gap-4 text-[9px] font-mono"><span className="text-[#7a9ab0]">Controls</span><span className="text-ok">{telemetry.controls_health_pct.toFixed(0)}%</span></div>
              <div className="flex justify-between gap-4 text-[9px] font-mono"><span className="text-[#7a9ab0]">Thermal</span><span className="text-ok">{telemetry.cooling_health_pct.toFixed(0)}%</span></div>
            </div>
          </div>
        </div>

        {/* Panel 4: Alert Log & System Status */}
        <div className="flex-[1.5] flex gap-4 p-3">
          <div className="flex-1 flex flex-col">
            <div className="flex justify-between items-center mb-2">
              <span className="font-mono text-[10px] text-[#c8d8e8] font-bold uppercase tracking-widest">Alert Log</span>
              <span className="font-mono text-[9px] text-[#7a9ab0] bg-[#1a2030] px-2 py-0.5 rounded cursor-pointer">All ▾</span>
            </div>
            <div className="flex-1 flex flex-col gap-1 overflow-y-auto pr-2">
              {mockLogs.map((log, i) => (
                <div key={i} className="flex gap-3 items-center py-1 border-b border-[#1a2030] last:border-0">
                  <span className={`w-1.5 h-1.5 rounded-full ${log.level === 'warn' ? 'bg-warn shadow-[0_0_5px_var(--color-warn)]' : 'bg-accent shadow-[0_0_5px_var(--color-accent)]'}`} />
                  <span className="font-mono text-[9px] text-[#4a7090]">{log.time}</span>
                  <span className={`font-mono text-[9px] ${log.level === 'warn' ? 'text-warn' : 'text-[#7a9ab0]'}`}>{log.msg}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="w-[180px] flex flex-col">
            <span className="font-mono text-[10px] text-[#c8d8e8] font-bold uppercase tracking-widest mb-3">System Status</span>
            <div className="flex flex-col gap-2">
              {sysStatus.map((sys, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <span className={`w-2 h-2 rounded-full ${sys.ok ? 'bg-ok shadow-[0_0_5px_var(--color-ok)]' : 'bg-crit shadow-[0_0_5px_var(--color-crit)]'}`} />
                  <span className="font-mono text-[9px] text-[#7a9ab0]">{sys.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}

export default BottomPanel
