import React from 'react'

interface TelemetryCardProps {
  label: string
  value: number | string
  unit: string
  status?: 'ok' | 'warn' | 'crit'
}

const TelemetryCard: React.FC<TelemetryCardProps> = ({ label, value, unit, status = 'ok' }) => {
  const statusColor = 
    status === 'crit' ? 'text-red-500' :
    status === 'warn' ? 'text-amber-500' :
    'text-emerald-400'

  return (
    <div className="flex flex-col p-3 bg-[#0d0d18] border border-[#141428] rounded-md relative overflow-hidden">
      <div className="absolute top-0 right-0 px-1 py-0.5 bg-red-900/30 text-red-500 text-[9px] font-mono border-b border-l border-red-900/50">
        [SIM]
      </div>
      <span className="text-[10px] text-[#7a9ab0] font-mono tracking-wider uppercase mb-1">{label}</span>
      <div className="flex items-baseline space-x-1">
        <span className={`text-xl font-mono font-medium ${statusColor}`}>
          {typeof value === 'number' ? value.toFixed(1) : value}
        </span>
        <span className="text-xs text-[#4a5568]">{unit}</span>
      </div>
    </div>
  )
}

export default TelemetryCard
