"use client";

import { useState, useEffect } from "react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from "recharts";

export default function VolatilityBoxPlot({ data }: { data: any[] }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-full h-[400px] flex items-center justify-center bg-white/5 rounded-2xl animate-pulse">
        <span className="text-xs text-muted-foreground font-mono">Loading volatility distribution...</span>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="w-full h-[400px] flex items-center justify-center bg-white/5 rounded-2xl border border-dashed border-white/10">
        <span className="text-sm text-muted-foreground font-mono">No volatility data available.</span>
      </div>
    );
  }

  // Group by phase and calculate min, max, avg volatility
  const phases = [
    "New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous", 
    "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent"
  ];

  const plotData = phases.map(phase => {
    const phaseData = data.filter(d => d.moonPhase === phase);
    const volatilities = phaseData.map(d => d.volatility || 0).sort((a, b) => a - b);
    
    if (volatilities.length === 0) return null;

    return {
      phase,
      min: parseFloat(volatilities[0].toFixed(2)),
      max: parseFloat(volatilities[volatilities.length - 1].toFixed(2)),
      avg: parseFloat((volatilities.reduce((a, b) => a + b, 0) / volatilities.length).toFixed(2)),
      low: parseFloat(volatilities[Math.floor(volatilities.length * 0.25)].toFixed(2)),
      high: parseFloat(volatilities[Math.floor(volatilities.length * 0.75)].toFixed(2)),
    };
  }).filter(Boolean);

  return (
    <div className="w-full h-[400px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={plotData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
          <XAxis 
            dataKey="phase" 
            angle={-45} 
            textAnchor="end" 
            interval={0}
            stroke="#474747"
            fontSize={10}
            tickLine={false}
          />
          <YAxis 
            stroke="#474747"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tickFormatter={(val) => `${val}%`}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: "#242424", 
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "12px",
              color: "#fff"
            }}
            formatter={(value: any, name: any) => [`${value}%`, name]}
          />
          {/* Box representation: High to Low */}
          <Bar dataKey="avg" fill="#FFC31C" radius={[4, 4, 0, 0]}>
            {plotData.map((entry: any, index: number) => (
              <Cell 
                key={`cell-${index}`} 
                fill={entry.phase.includes("Full") || entry.phase.includes("New") ? "#FFC31C" : "rgba(255,255,255,0.2)"} 
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
