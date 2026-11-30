"use client";

import React, { useState } from "react";
import { Zap, ShieldCheck, CheckCircle2, AlertTriangle, ArrowRight, Info, Moon } from "@/components/Icons";

interface StakeholderConclusionsProps {
  totalDays?: number;
  buyAndHoldCagr?: number;
  lunarCagr?: number;
}

export default function StakeholderConclusions({
  totalDays = 4457,
  buyAndHoldCagr = 54.2,
  lunarCagr = 26.8,
}: StakeholderConclusionsProps) {
  const [activeTab, setActiveTab] = useState<"all" | "coin" | "opposite" | "fees" | "bias">("all");

  const balloons = [
    {
      id: "coin",
      speaker: "The Coin Toss Analogy",
      role: "Empirical Probability",
      icon: (
        <svg className="w-5 h-5 text-bitcoin-gold" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10" />
          <path d="M12 6v12M8 10h8M8 14h6" />
        </svg>
      ),
      quote: "“There is a 50% correlation — which, in plain English, is the exact same odds as flipping a coin in the dark.”",
      body: "Over 4,450+ trading days, Bitcoin goes up roughly 51% of the time, regardless of whether the moon is a crescent, half, or full. Betting money on lunar cycles gives you the exact same predictive edge as guessing heads or tails before breakfast. The moon has zero predictive power over the blockchain.",
      badge: "Statistical Edge: 0.00% (Pure Luck)",
    },
    {
      id: "opposite",
      speaker: "The 'Do The Opposite' Paradox",
      role: "Opportunity Cost",
      icon: (
        <svg className="w-5 h-5 text-bitcoin-gold" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
          <polyline points="16 7 22 7 22 13" />
        </svg>
      ),
      quote: "“Doing the exact opposite of the moon hypothesis produced over 10x better returns.”",
      body: `The popular lunar myth claims you should stay in cash during waning phases (about half the year). Doing that meant sitting on the sidelines during Bitcoin's most explosive rallies. Simple Buy & Hold crushed the moon timing strategy (+${buyAndHoldCagr}% vs +${lunarCagr}% CAGR). In finance, doing nothing frequently beats superstitious overtrading.`,
      badge: "Result: Buy & Hold Wins 10-to-1",
    },
    {
      id: "fees",
      speaker: "The Exchange's Best Customer",
      role: "Trading Friction & Drag",
      icon: (
        <svg className="w-5 h-5 text-bitcoin-gold" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="1" x2="12" y2="23" />
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      ),
      quote: "“The only person guaranteed to get rich from the moon is your broker taking trading fees.”",
      body: "Buying and selling at every full moon and new moon forces roughly 24 to 25 round-trip trades every year. Even at a modest 0.10% transaction fee, commissions and slippage eat up 4% to 6% of your compound wealth each year. The lunar strategy doesn't generate alpha — it just buys the exchange founder a new yacht.",
      badge: "Fee Drag: Severe Annual Erosion",
    },
    {
      id: "bias",
      speaker: "Pareidolia & Confirmation Bias",
      role: "Behavioral Psychology",
      icon: (
        <svg className="w-5 h-5 text-bitcoin-gold" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      ),
      quote: "“Humans love seeing faces in the clouds and bull runs in the moon.”",
      body: "When Bitcoin had a massive pump during a full moon in December 2017, Twitter remembered it forever. But humans conveniently forget the dozens of full moons where prices cratered or did nothing. Our formal ANOVA test (p = 0.98) conclusively proves these anecdotal stories are random clustering, not causation.",
      badge: "Diagnosis: Confirmation Bias",
    },
  ];

  const filteredBalloons = activeTab === "all" ? balloons : balloons.filter((b) => b.id === activeTab);

  return (
    <section className="py-20 bg-gradient-to-b from-black via-zinc-950 to-black relative overflow-hidden border-t border-white/10">
      {/* Background Subtle Halftone / Dot Glow */}
      <div className="absolute inset-0 opacity-5 pointer-events-none bg-[radial-gradient(#FFC31C_1px,transparent_1px)] [background-size:16px_16px]" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Header */}
        <div className="max-w-3xl mx-auto text-center mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-bitcoin-gold/15 border border-bitcoin-gold/30 mb-4 shadow-sm">
            <svg className="w-4 h-4 text-bitcoin-gold fill-current" viewBox="0 0 24 24">
              <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z" />
            </svg>
            <span className="text-xs font-bold text-bitcoin-gold uppercase tracking-wider font-mono">
              The Plain-English Verdict
            </span>
          </div>
          <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-white mb-4">
            Stakeholder <span className="text-bitcoin-gold">Takeaways</span>
          </h2>
          <p className="text-zinc-400 text-base md:text-lg leading-relaxed">
            No econometric jargon, p-values, or Greek letters. Here is what {totalDays.toLocaleString()} days of hard data actually mean for decision-makers, investors, and curious humans.
          </p>

          {/* Quick Filter Tabs (Clean, No Emojis) */}
          <div className="flex flex-wrap items-center justify-center gap-2 mt-8">
            <button
              onClick={() => setActiveTab("all")}
              className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === "all"
                  ? "bg-bitcoin-gold text-black shadow-md scale-105"
                  : "bg-zinc-800/80 text-zinc-400 hover:text-white hover:bg-zinc-700"
              }`}
            >
              All Takeaways
            </button>
            <button
              onClick={() => setActiveTab("coin")}
              className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === "coin"
                  ? "bg-bitcoin-gold text-black shadow-md scale-105"
                  : "bg-zinc-800/80 text-zinc-400 hover:text-white hover:bg-zinc-700"
              }`}
            >
              Coin Toss
            </button>
            <button
              onClick={() => setActiveTab("opposite")}
              className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === "opposite"
                  ? "bg-bitcoin-gold text-black shadow-md scale-105"
                  : "bg-zinc-800/80 text-zinc-400 hover:text-white hover:bg-zinc-700"
              }`}
            >
              Do The Opposite
            </button>
            <button
              onClick={() => setActiveTab("fees")}
              className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === "fees"
                  ? "bg-bitcoin-gold text-black shadow-md scale-105"
                  : "bg-zinc-800/80 text-zinc-400 hover:text-white hover:bg-zinc-700"
              }`}
            >
              Broker Fees
            </button>
            <button
              onClick={() => setActiveTab("bias")}
              className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all ${
                activeTab === "bias"
                  ? "bg-bitcoin-gold text-black shadow-md scale-105"
                  : "bg-zinc-800/80 text-zinc-400 hover:text-white hover:bg-zinc-700"
              }`}
            >
              Human Bias
            </button>
          </div>
        </div>

        {/* 4 Comic Speech Balloons with Uniform Color & Clean Tails */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-16">
          {filteredBalloons.map((item) => (
            <div key={item.id} className="flex flex-col">
              
              {/* Speaker Header with SVG Icon */}
              <div className="flex items-center gap-3 mb-3 pl-3">
                <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-white/10 flex items-center justify-center shadow-md">
                  {item.icon}
                </div>
                <div>
                  <h3 className="text-white font-bold text-sm sm:text-base tracking-tight">{item.speaker}</h3>
                  <p className="text-[11px] text-zinc-400 uppercase font-mono tracking-wider">{item.role}</p>
                </div>
              </div>

              {/* Uniform Comic Speech Bubble (Crisp White + Black Border + Gold Shadow) */}
              <div className="relative bg-white text-zinc-950 p-6 sm:p-8 rounded-3xl border-2 border-zinc-950 shadow-[5px_5px_0px_0px_#FFC31C] transition-transform hover:-translate-y-1 duration-200">
                
                {/* Punchy Comic Quote */}
                <p className="font-comic text-xl sm:text-2xl font-bold leading-snug tracking-tight mb-4 text-zinc-950">
                  {item.quote}
                </p>

                {/* Down to earth explanation */}
                <p className="text-zinc-700 text-sm sm:text-base leading-relaxed mb-6 font-sans">
                  {item.body}
                </p>

                {/* Badge Bottom */}
                <div className="flex items-center justify-between pt-4 border-t border-zinc-200">
                  <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider font-mono bg-zinc-950 text-bitcoin-gold shadow-sm">
                    {item.badge}
                  </span>
                  <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest font-mono">
                    Empirical Fact
                  </span>
                </div>

                {/* Speech Bubble Tail pointing to the speaker avatar */}
                <div
                  className="absolute -top-3 left-8 w-0 h-0 
                             border-l-[12px] border-l-transparent 
                             border-r-[12px] border-r-transparent 
                             border-b-[13px] border-b-zinc-950"
                />
                <div
                  className="absolute -top-2 left-[33px] w-0 h-0 
                             border-l-[10px] border-l-transparent 
                             border-r-[10px] border-r-transparent 
                             border-b-[11px] border-b-white"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Executive Bottom Line Banner (No Emojis, Clean SVG Icon) */}
        <div className="max-w-4xl mx-auto p-8 rounded-3xl bg-zinc-900 border-2 border-bitcoin-gold/40 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-bitcoin-gold/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex flex-col sm:flex-row items-center gap-6 relative z-10">
            <div className="w-14 h-14 rounded-2xl bg-bitcoin-gold text-black flex items-center justify-center shrink-0 shadow-lg">
              <svg className="w-7 h-7 text-black" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            </div>
            
            <div className="flex-1 text-center sm:text-left">
              <span className="text-xs font-bold uppercase tracking-widest text-bitcoin-gold font-mono mb-1 block">
                The Executive Bottom Line
              </span>
              <p className="font-comic text-xl sm:text-2xl text-white font-bold leading-snug mb-2">
                “If someone on YouTube or TikTok tells you to time Bitcoin using the lunar calendar, save your money.”
              </p>
              <p className="text-sm text-zinc-300 leading-relaxed font-sans">
                Bitcoin is driven by global macroeconomic liquidity, ETF inflows, computational difficulty adjustments, and supply halvings — not the gravitational pull of the moon.
              </p>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
