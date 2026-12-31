"use client";

import { TrendingUp, ArrowRight, Zap, Target, ShieldCheck, AlertCircle, Download } from "lucide-react";
import Link from "next/link";
import { getMoonData, type MoonData } from "@/lib/moon";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";

export default function Hero({ 
  latestPrice, 
  totalDays 
}: { 
  latestPrice?: number; 
  totalDays?: number; 
}) {
  const [moonData, setMoonData] = useState<MoonData | null>(null);

  useEffect(() => {
    setMoonData(getMoonData(new Date()));
  }, []);

  const getCorrelationIndication = (phase: string) => {
    if (phase.includes("Waxing") || phase === "New Moon") {
      return { 
        label: "Bullish Bias", 
        subLabel: "Buy Accumulation", 
        color: "text-green-400", 
        bgColor: "bg-green-400/10",
        borderColor: "border-green-400/20",
        icon: <TrendingUp className="w-5 h-5 text-green-400" />
      };
    }
    if (phase.includes("Waning") || phase === "Full Moon") {
      return { 
        label: "Volatility Alert", 
        subLabel: "Sell/De-risk", 
        color: "text-red-400", 
        bgColor: "bg-red-400/10",
        borderColor: "border-red-400/20",
        icon: <AlertCircle className="w-5 h-5 text-red-400" />
      };
    }
    return { 
      label: "Neutral State", 
      subLabel: "Consolidation", 
      color: "text-bitcoin-gold", 
      bgColor: "bg-bitcoin-gold/10",
      borderColor: "border-bitcoin-gold/20",
      icon: <Zap className="w-5 h-5 text-bitcoin-gold" />
    };
  };

  const indication = moonData ? getCorrelationIndication(moonData.moonPhase) : null;

  return (
    <section className="relative pt-20 pb-32 overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-gradient-radial from-bitcoin-gold/10 to-transparent pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-bitcoin-gold/10 border border-bitcoin-gold/20 mb-6">
              <Zap className="w-4 h-4 text-bitcoin-gold" />
              <span className="text-xs font-bold text-bitcoin-gold uppercase tracking-wider">Experimental Data Analysis</span>
            </div>
            
            <h1 className="text-hero mb-8">
              BITCOIN MEETS THE <br />
              <span className="text-bitcoin-gold">LUNAR CYCLE</span>
            </h1>
            
            <p className="text-xl text-muted-foreground mb-10 max-w-xl leading-relaxed">
              An exploratory experiment investigating potential correlations between Bitcoin market behavior and lunar phases.
              <br />
              100% data-driven, 0% financial advice.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <Link 
                href="/analytics" 
                className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-bitcoin-gold text-black font-black rounded-2xl hover:brightness-110 transition-all text-lg group"
              >
                Launch Analytics
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <a 
                href="/data/btc_lunar_daily.csv"
                download="btc_lunar_daily.csv"
                className="inline-flex items-center justify-center gap-2 px-6 py-4 bg-white/5 border border-white/10 text-white font-bold rounded-2xl hover:bg-white/10 transition-all text-base"
              >
                <Download className="w-4 h-4 text-bitcoin-gold" />
                Download Dataset (.CSV)
              </a>
            </div>
            
            <div className="mt-12 flex items-center gap-8 border-t border-white/5 pt-12">
              <div>
                <p className="text-2xl font-black text-white">{totalDays ? `${totalDays.toLocaleString()}+` : "4,400+"}</p>
                <p className="text-xs text-muted-foreground uppercase font-bold tracking-widest">Verified Days</p>
              </div>
              <div className="w-px h-8 bg-white/10" />
              <div>
                <p className="text-2xl font-black text-white">8</p>
                <p className="text-xs text-muted-foreground uppercase font-bold tracking-widest">Moon Phases</p>
              </div>
              <div className="w-px h-8 bg-white/10" />
              <div>
                <p className="text-2xl font-black text-white">p = 0.98</p>
                <p className="text-xs text-muted-foreground uppercase font-bold tracking-widest">ANOVA Significance</p>
              </div>
            </div>
          </div>
          
          <div className="relative flex justify-center lg:justify-end">
            <div className="relative flex flex-col items-center justify-center overflow-visible">
              
              {/* Moon Visual Container - Large and transparent background */}
              <div className="relative w-80 h-80 md:w-[500px] md:h-[500px] mb-12">
                {/* Glow effects */}
                <div className="absolute inset-[-10%] rounded-full bg-bitcoin-gold/5 blur-[100px] pointer-events-none" />
                <div className="absolute inset-[-5%] rounded-full bg-white/5 blur-[80px] pointer-events-none animate-pulse" />
                
                <div className="relative isolate w-full h-full rounded-full overflow-hidden shadow-[0_0_150px_rgba(255,255,255,0.06)] border border-white/10 bg-black">
                  <Image 
                    src="/images/moon.jpg" 
                    alt={
                      moonData
                        ? `Current Moon Phase: ${moonData.moonPhase} (${moonData.moonIllumination.toFixed(1)}% illumination)`
                        : "Current Moon Phase"
                    }
                    fill 
                    priority
                    className="object-cover"
                    style={{ transform: "scale(1.225) translate(-0.49%, 0.54%)" }}
                  />
                  {/* Physically accurate 3D spherical lunar terminator shader */}
                  <MoonShader phaseAngle={moonData?.phaseAngle ?? null} />
                </div>
              </div>

              {/* Data Overlay */}
              {moonData && indication && (
                <div className="text-center w-full relative z-20">
                  <div className="flex flex-col items-center mb-8">
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-[0.4em] mb-3">Current Data Point</span>
                    <h3 className="text-5xl font-black text-white uppercase tracking-tight mb-3">{moonData.moonPhase}</h3>
                    <div className="px-4 py-1.5 rounded-full bg-bitcoin-gold/10 border border-bitcoin-gold/20 text-bitcoin-gold font-bold text-xs uppercase tracking-widest">
                      {moonData.moonIllumination.toFixed(1)}% Illumination
                    </div>
                  </div>
                  
                  <div className={`inline-flex items-center gap-5 px-10 py-5 rounded-2xl border ${indication.borderColor} ${indication.bgColor} backdrop-blur-3xl shadow-2xl`}>
                    <div className="p-3 rounded-xl bg-black/40">
                      {indication.icon}
                    </div>
                    <div className="text-left">
                      <div className={`text-lg font-black uppercase tracking-widest ${indication.color}`}>{indication.label}</div>
                      <div className="text-xs font-bold text-white/70 uppercase">{indication.subLabel}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function MoonShader({ phaseAngle }: { phaseAngle: number | null }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || phaseAngle === null) return;

    const size = 256;
    if (canvas.width !== size || canvas.height !== size) {
      canvas.width = size;
      canvas.height = size;
    }

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const imageData = ctx.createImageData(size, size);
    const data = imageData.data;

    // 3D orthographic spherical illumination:
    // phaseAngle = 0° (New Moon), 90° (First Quarter, right lit),
    // 180° (Full Moon), 270° (Last Quarter, left lit).
    const rad = (phaseAngle * Math.PI) / 180;
    const lx = Math.sin(rad);
    const lz = -Math.cos(rad);

    // Smooth terminator falloff and subtle earthshine (~5%) on the night side
    const penumbraMin = -0.03;
    const penumbraMax = 0.22;
    const maxShadowAlpha = 242; // ~95% opacity black for deep shadow with faint earthshine

    for (let py = 0; py < size; py++) {
      const v = ((py + 0.5) / size) * 2 - 1;
      const v2 = v * v;

      for (let px = 0; px < size; px++) {
        const u = ((px + 0.5) / size) * 2 - 1;
        const r2 = u * u + v2;
        const idx = (py * size + px) * 4;

        if (r2 >= 1) {
          data[idx] = 0;
          data[idx + 1] = 0;
          data[idx + 2] = 0;
          data[idx + 3] = 255;
          continue;
        }

        const z = Math.sqrt(1 - r2);
        const mu = u * lx + z * lz;

        // Smoothstep transition across the lunar terminator
        const t = Math.min(1, Math.max(0, (mu - penumbraMin) / (penumbraMax - penumbraMin)));
        const lit = t * t * (3 - 2 * t);

        data[idx] = 0;
        data[idx + 1] = 0;
        data[idx + 2] = 0;
        data[idx + 3] = Math.round((1 - lit) * maxShadowAlpha);
      }
    }

    ctx.putImageData(imageData, 0, 0);
  }, [phaseAngle]);

  return (
    <div className="absolute inset-0 pointer-events-none select-none" aria-hidden="true">
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 w-full h-full transition-opacity duration-500 ${
          phaseAngle === null ? "opacity-0" : "opacity-100"
        }`}
      />
      {/* Subtle spherical limb depth */}
      <div className="absolute inset-0 rounded-full shadow-[inset_0_0_24px_rgba(0,0,0,0.55)]" />
    </div>
  );
}
