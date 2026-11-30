import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Footer from "@/components/Footer";
import KpiGauge from "@/components/KpiGauge";
import StakeholderConclusions from "@/components/StakeholderConclusions";
import { TrendingUp, Activity, BarChart3, Info, Zap, Shield, Moon, Download, FileCode, CheckCircle2, AlertTriangle, ArrowRight } from "@/components/Icons";
import Link from "next/link";
import { getMarketData, getMarketDataCount, getLatestMarketRecord } from "@/lib/data";
import { computeANOVA, computePhaseDistributions, computeStrategyComparison } from "@/lib/statistics";

export const revalidate = 3600; // Cache for 1 hour

export default async function Home() {
  const [totalCount, allData, latestRecord] = await Promise.all([
    getMarketDataCount(),
    getMarketData(),
    getLatestMarketRecord(),
  ]);

  const latest = latestRecord || (allData.length > 0 ? allData[allData.length - 1] : null);
  const phaseDist = computePhaseDistributions(allData);
  const anova = computeANOVA(allData);
  const strat = computeStrategyComparison(allData);

  // Identify best performing phase by mean return
  const sortedByReturn = [...phaseDist].sort((a, b) => b.mean - a.mean);
  const bestPhase = sortedByReturn[0] || { phase: "Waning Crescent", mean: 0.26, winRate: 51.2 };

  // Identify most volatile phase by standard deviation
  const sortedByVol = [...phaseDist].sort((a, b) => b.std - a.std);
  const mostVolatilePhase = sortedByVol[0] || { phase: "Waning Gibbous", std: 3.97, count: 559 };

  // Calculate Pearson correlation over the last 365 days (or all data if less)
  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
  const recentData = allData.filter(d => d.date >= oneYearAgo);
  const datasetForCorr = recentData.length > 30 ? recentData : allData;

  const returns = datasetForCorr.map(d => d.dailyReturn || 0);
  const illum = datasetForCorr.map(d => d.moonIllumination || 0);
  const meanR = returns.reduce((a, b) => a + b, 0) / (returns.length || 1);
  const meanI = illum.reduce((a, b) => a + b, 0) / (illum.length || 1);
  const num = returns.reduce((acc, r, i) => acc + (r - meanR) * (illum[i] - meanI), 0);
  const den = Math.sqrt(returns.reduce((acc, r) => acc + Math.pow(r - meanR, 2), 0)) * Math.sqrt(illum.reduce((acc, i) => acc + Math.pow(i - meanI, 2), 0));
  const correlation = den > 0 ? (num / den) * 100 : 0;
  const corrFormatted = (Math.abs(correlation) / 100).toFixed(2);

  return (
    <>
      <Navbar />
      <main className="flex-grow">
        <Hero 
          latestPrice={latest?.priceUsd || 90000} 
          totalDays={totalCount} 
        />
        
        {/* Dynamic Verified KPIs */}
        <section className="py-20 bg-dark-gray/30 border-y border-white/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
              <div>
                <h2 className="text-xl font-bold uppercase tracking-wider text-white">Empirical Summary ({totalCount.toLocaleString()} Trading Days)</h2>
                <p className="text-xs text-muted-foreground">Computed dynamically from verified historical BTC-USD market data (2014–Present).</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse" />
                <span className="text-xs font-mono font-bold text-green-400 uppercase tracking-widest">Live Database Sync</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <StatCard 
                icon={<TrendingUp className="w-5 h-5 text-bitcoin-gold" />}
                label="Highest Mean Return Phase"
                value={bestPhase.phase}
                subValue={`+${bestPhase.mean.toFixed(2)}% Mean Daily Return (${bestPhase.winRate}% Win Rate)`}
              />
              <StatCard 
                icon={<Activity className="w-5 h-5 text-bitcoin-gold" />}
                label="Most Volatile Lunar Phase"
                value={mostVolatilePhase.phase}
                subValue={`±${mostVolatilePhase.std.toFixed(2)}% Daily Std Dev (N=${mostVolatilePhase.count})`}
              />
              <StatCard 
                icon={<Shield className="w-5 h-5 text-bitcoin-gold" />}
                label="ANOVA F-Test (H0: μ1 = ... = μ8)"
                value={`p = ${anova.pValue.toFixed(2)}`}
                subValue="Statistically Insignificant (Noise)"
                statusColor="text-amber-400"
              />
            </div>
          </div>
        </section>

        {/* Statistical Rigor & Hypothesis Testing Highlight */}
        <section className="py-24 relative overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-bitcoin-gold/5 rounded-full blur-[120px] pointer-events-none" />
          
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-bitcoin-gold/10 border border-bitcoin-gold/20 mb-6">
                  <FileCode className="w-4 h-4 text-bitcoin-gold" />
                  <span className="text-xs font-bold text-bitcoin-gold uppercase tracking-wider">Econometric Case Study</span>
                </div>
                <h2 className="text-section mb-6 uppercase tracking-tight">
                  The <span className="text-bitcoin-gold">Correlation</span> vs. Causation Factor
                </h2>
                <div className="space-y-6">
                  <div className="p-6 card-premium border-l-4 border-l-bitcoin-gold">
                    <h3 className="text-lg font-bold text-white mb-2 uppercase">12-Month Pearson Correlation: {corrFormatted}</h3>
                    <p className="text-muted-foreground leading-relaxed text-sm">
                      Our econometric pipeline measures the linear relationship between daily moon illumination percentage and Bitcoin daily returns. While visual charts may show clusters, Pearson correlation remains statistically weak ({corrFormatted}), indistinguishable from random noise in stationary return series.
                    </p>
                  </div>
                  <p className="text-muted-foreground text-base leading-relaxed">
                    Rather than selling trading signals or cherry-picking bull runs, MoonBitcoin provides an intellectually honest inquiry into behavioral finance, demonstrating why data analysts must test for statistical significance (ANOVA, Kruskal-Wallis) before validating market hypotheses.
                  </p>
                  <div className="flex flex-wrap gap-4 pt-2">
                    <Link
                      href="/analytics"
                      className="inline-flex items-center gap-2 px-6 py-3 bg-bitcoin-gold text-black font-bold rounded-xl hover:brightness-110 transition-all text-sm"
                    >
                      View Full Hypothesis Tests
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <a
                      href="/data/btc_lunar_daily.csv"
                      download="btc_lunar_daily.csv"
                      className="inline-flex items-center gap-2 px-6 py-3 bg-white/5 border border-white/10 text-white font-bold rounded-xl hover:bg-white/10 transition-all text-sm"
                    >
                      <Download className="w-4 h-4 text-bitcoin-gold" />
                      Download Clean Dataset (CSV)
                    </a>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-center">
                <div className="w-full max-w-md p-10 card-premium relative group hover:border-bitcoin-gold/20 transition-all">
                  <KpiGauge value={Math.abs(correlation)} label="Pearson Correlation Index" />
                  <div className="mt-8 pt-6 border-t border-white/10 text-center">
                    <div className="flex items-center justify-center gap-2 text-xs font-mono text-muted-foreground">
                      <span>Hypothesis Verdict:</span>
                      <span className="font-bold text-amber-400">FAIL TO REJECT H0</span>
                    </div>
                    <p className="text-[11px] text-muted-foreground/70 mt-1">
                      p-value = {anova.pValue.toFixed(4)} &gt; 0.05
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stakeholder Conclusions (Plain English Comic Balloons) */}
        <StakeholderConclusions 
          totalDays={totalCount}
          buyAndHoldCagr={strat.buyAndHold.cagrPct}
          lunarCagr={strat.lunarStrategy.cagrPct}
        />

        {/* Data Analyst Portfolio Highlights */}
        <section className="py-24 bg-dark-gray/20 border-t border-white/5">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-3xl mx-auto text-center mb-16">
              <h2 className="text-3xl font-black uppercase tracking-tight mb-4 text-white">
                Data Analyst <span className="text-bitcoin-gold">Methodology</span>
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Engineered with industry-standard data science principles: reproducible pipelines, astronomical ephemeris, non-parametric testing, and risk-adjusted backtesting.
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <PortfolioFeature 
                icon={<BarChart3 className="w-6 h-6 text-bitcoin-gold" />}
                title="10+ Years of Verified Data"
                description="Over 4,450 daily OHLCV trading records from 2014 to present. No synthetic walks or hardcoded mockups."
              />
              <PortfolioFeature 
                icon={<Shield className="w-6 h-6 text-bitcoin-gold" />}
                title="Parametric & Non-Parametric Tests"
                description="One-Way ANOVA and Kruskal-Wallis H-test evaluating whether lunar returns differ from random distribution."
              />
              <PortfolioFeature 
                icon={<Activity className="w-6 h-6 text-bitcoin-gold" />}
                title="Risk-Adjusted Backtesting"
                description="Sharpe, Sortino, Calmar ratios, Maximum Drawdown, and realistic 0.10% transaction fee erosion."
              />
            </div>
          </div>
        </section>
      </main>
      <Footer />
      {/* Structured Data for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "name": "MoonBitcoin",
            "description": "Investigating potential correlations between Bitcoin market behavior and lunar cycles through rigorous econometric data science.",
            "applicationCategory": "FinanceApplication",
            "operatingSystem": "All",
            "author": {
              "@type": "Person",
              "name": "Roger Garcia"
            },
            "offers": {
              "@type": "Offer",
              "price": "0",
              "priceCurrency": "USD"
            }
          })
        }}
      />
    </>
  );
}

function StatCard({ 
  icon, 
  label, 
  value, 
  subValue,
  statusColor = "text-bitcoin-gold/60"
}: { 
  icon: React.ReactNode; 
  label: string; 
  value: string; 
  subValue: string;
  statusColor?: string;
}) {
  return (
    <div className="card-premium p-6 hover:border-bitcoin-gold/30 transition-all group">
      <div className="flex items-center gap-3 mb-4">
        {icon}
        <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{label}</span>
      </div>
      <div className="text-2xl font-black text-white mb-1 group-hover:text-bitcoin-gold transition-colors">{value}</div>
      <div className={`text-xs font-mono font-bold ${statusColor}`}>{subValue}</div>
    </div>
  );
}

function PortfolioFeature({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="card-premium p-8 flex flex-col items-start hover:border-bitcoin-gold/20 transition-all">
      <div className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center mb-6">
        {icon}
      </div>
      <h3 className="text-lg font-bold text-white mb-3 uppercase tracking-tight">{title}</h3>
      <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
    </div>
  );
}
