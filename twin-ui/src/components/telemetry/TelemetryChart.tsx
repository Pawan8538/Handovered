import React from 'react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'
import { useTwinStore } from '../../state/twinStore'

const TelemetryChart: React.FC = () => {
  const history = useTwinStore(state => state.history)

  return (
    <div className="flex w-full h-full space-x-4">
      {/* RPM Chart */}
      <div className="flex-1 bg-[#090910] border border-[#141428] p-2 flex flex-col relative">
        <div className="absolute top-0 right-0 px-1 bg-red-900/30 text-red-500 text-[9px] font-mono border-b border-l border-red-900/50 z-10">
          [SIM]
        </div>
        <span className="text-[10px] text-[#7a9ab0] font-mono mb-2 uppercase">RPM Trend</span>
        <div className="flex-1 min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a2040" vertical={false} />
              <XAxis dataKey="t" hide />
              <YAxis domain={['auto', 'auto']} stroke="#4a5568" fontSize={10} tickFormatter={(val) => Math.round(val).toString()} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#090910', borderColor: '#1a2040', fontSize: '10px' }}
                labelFormatter={() => ''}
              />
              <Line type="monotone" dataKey="rpm" stroke="#00d4ff" strokeWidth={1.5} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* CHT Avg Chart */}
      <div className="flex-1 bg-[#090910] border border-[#141428] p-2 flex flex-col relative">
        <div className="absolute top-0 right-0 px-1 bg-red-900/30 text-red-500 text-[9px] font-mono border-b border-l border-red-900/50 z-10">
          [SIM]
        </div>
        <span className="text-[10px] text-[#7a9ab0] font-mono mb-2 uppercase">CHT Avg (°C)</span>
        <div className="flex-1 min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a2040" vertical={false} />
              <XAxis dataKey="t" hide />
              <YAxis domain={[120, 240]} stroke="#4a5568" fontSize={10} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#090910', borderColor: '#1a2040', fontSize: '10px' }}
                labelFormatter={() => ''}
              />
              <Line type="monotone" dataKey="cht_avg" stroke="#ffaa00" strokeWidth={1.5} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Health % Chart */}
      <div className="flex-1 bg-[#090910] border border-[#141428] p-2 flex flex-col relative">
        <div className="absolute top-0 right-0 px-1 bg-red-900/30 text-red-500 text-[9px] font-mono border-b border-l border-red-900/50 z-10">
          [SIM]
        </div>
        <span className="text-[10px] text-[#7a9ab0] font-mono mb-2 uppercase">Overall Health (%)</span>
        <div className="flex-1 min-h-0">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={history} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a2040" vertical={false} />
              <XAxis dataKey="t" hide />
              <YAxis domain={[0, 100]} stroke="#4a5568" fontSize={10} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#090910', borderColor: '#1a2040', fontSize: '10px' }}
                labelFormatter={() => ''}
              />
              <Line type="monotone" dataKey="health" stroke="#00ff88" strokeWidth={1.5} dot={false} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

export default TelemetryChart
