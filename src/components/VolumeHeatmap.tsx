"use client";

import { useState, useEffect } from "react";
import { 
  ScatterChart, 
  Scatter, 
  XAxis, 
  YAxis, 
  ZAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";

export default function VolumeHeatmap({ data }: { data: any[] }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-full h-[400px] flex items-center justify-center bg-white/5 rounded-2xl animate-pulse">
        <span className="text-xs text-muted-foreground font-mono">Loading volume heatmap...</span>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="w-full h-[400px] flex items-center justify-center bg-white/5 rounded-2xl border border-dashed border-white/10">
        <span className="text-sm text-muted-foreground font-mono">No trading volume data available.</span>
      </div>
    );
  }

  const plotData = data
    .map(d => ({
      illumination: Math.round(d.moonIllumination || 0),
      volume: parseFloat(((d.volumeUsd || 0) / 1000000000).toFixed(2)), // Billions
      price: d.priceUsd || 0
    }))
    .filter(d => d.volume > 0);

  return (
    <div className="w-full h-[400px]">
      <ResponsiveContainer width="100%" height="100%">
        <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
          <XAxis 
            type="number" 
            dataKey="illumination" 
            name="Illumination" 
            unit="%" 
            domain={[0, 100]}
            stroke="#474747"
            fontSize={12}
            tickLine={false}
          />
          <YAxis 
            type="number" 
            dataKey="volume" 
            name="Volume" 
            unit="B" 
            stroke="#474747"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tickFormatter={(val) => `$${val}B`}
          />
          <ZAxis type="number" dataKey="price" range={[40, 200]} />
          <Tooltip 
            cursor={{ strokeDasharray: '3 3' }}
            contentStyle={{ 
              backgroundColor: "#242424", 
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "12px",
              color: "#fff"
            }}
            formatter={(value: any, name: any) => [
              name === "Volume" ? `$${value} Billion` : name === "Illumination" ? `${value}%` : `$${Number(value).toLocaleString()}`,
              name
            ]}
          />
          <Scatter 
            name="Market Days" 
            data={plotData} 
            fill="#FFC31C" 
            fillOpacity={0.4} 
          />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  );
}
