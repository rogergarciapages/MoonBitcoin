"use client";

import { useState, useEffect } from "react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend
} from "recharts";
import { format } from "date-fns";

export default function AlphaComparisonChart({ data }: { data: any[] }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-full h-[400px] flex items-center justify-center bg-white/5 rounded-2xl animate-pulse">
        <span className="text-xs text-muted-foreground font-mono">Loading alpha comparison chart...</span>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="w-full h-[400px] flex items-center justify-center bg-white/5 rounded-2xl border border-dashed border-white/10">
        <span className="text-sm text-muted-foreground font-mono">No backtest data available for this range.</span>
      </div>
    );
  }

  // Calculate cumulative returns for Buy & Hold vs Lunar Strategy
  // Lunar Strategy: Long during Waxing (New -> Full), Flat during Waning (Full -> New)
  let buyAndHold = 100;
  let lunarStrategy = 100;
  
  const chartData = data.map((d, i) => {
    if (i > 0) {
      const dailyReturn = d.dailyReturn || 0;
      buyAndHold = buyAndHold * (1 + dailyReturn / 100);
      
      // Strategy: Only be in the market if it's Waxing phases
      const isWaxing = d.moonPhase?.includes("Waxing") || d.moonPhase === "New Moon" || d.moonPhase === "First Quarter";
      if (isWaxing) {
        lunarStrategy = lunarStrategy * (1 + dailyReturn / 100);
      }
    }
    
    return {
      date: d.date,
      "Buy & Hold": parseFloat(buyAndHold.toFixed(2)),
      "Lunar Strategy": parseFloat(lunarStrategy.toFixed(2)),
    };
  });

  return (
    <div className="w-full h-[400px]">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 0 }}>
          <XAxis 
            dataKey="date" 
            tickFormatter={(str) => {
              try {
                return format(new Date(str), "MMM yyyy");
              } catch {
                return str;
              }
            }}
            stroke="#474747"
            fontSize={12}
            tickLine={false}
            axisLine={false}
          />
          <YAxis 
            stroke="#474747"
            fontSize={12}
            tickLine={false}
            axisLine={false}
            tickFormatter={(val) => `$${val}`}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: "#242424", 
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "12px",
              color: "#fff"
            }}
            labelFormatter={(label) => {
              try {
                return format(new Date(label), "MMMM d, yyyy");
              } catch {
                return label;
              }
            }}
          />
          <Legend verticalAlign="top" height={36}/>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.05)" />
          <Line 
            type="monotone" 
            dataKey="Buy & Hold" 
            stroke="#ffffff" 
            strokeWidth={2}
            dot={false}
            animationDuration={1500}
          />
          <Line 
            type="monotone" 
            dataKey="Lunar Strategy" 
            stroke="#FFC31C" 
            strokeWidth={2}
            dot={false}
            animationDuration={1500}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
