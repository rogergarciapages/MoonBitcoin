/**
 * Econometric & Statistical Suite for MoonBitcoin
 * Implements rigorous hypothesis testing, non-parametric analysis,
 * and risk-adjusted portfolio performance metrics.
 */

// Regularized Incomplete Beta Function for F-distribution and Student's t p-values
function betacf(a: number, b: number, x: number): number {
  const MAXIT = 100;
  const EPS = 3.0e-7;
  const FPMIN = 1.0e-30;

  const qab = a + b;
  const qap = a + 1.0;
  const qam = a - 1.0;
  let c = 1.0;
  let d = 1.0 - (qab * x) / qap;
  if (Math.abs(d) < FPMIN) d = FPMIN;
  d = 1.0 / d;
  let h = d;

  for (let m = 1; m <= MAXIT; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1.0 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1.0 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1.0 / d;
    h *= d * c;

    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1.0 + aa * d;
    if (Math.abs(d) < FPMIN) d = FPMIN;
    c = 1.0 + aa / c;
    if (Math.abs(c) < FPMIN) c = FPMIN;
    d = 1.0 / d;
    const del = d * c;
    h *= del;
    if (Math.abs(del - 1.0) < EPS) break;
  }
  return h;
}

function gammln(xx: number): number {
  const cof = [
    76.18009172947146, -86.50532032941677, 24.01409824083091,
    -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5
  ];
  let x = xx;
  let y = xx;
  let tmp = x + 5.5;
  tmp -= (x + 0.5) * Math.log(tmp);
  let ser = 1.000000000190015;
  for (let j = 0; j < 6; j++) {
    y += 1.0;
    ser += cof[j] / y;
  }
  return -tmp + Math.log((2.5066282746310005 * ser) / x);
}

export function betai(a: number, b: number, x: number): number {
  if (x < 0.0 || x > 1.0) return 0.0;
  if (x === 0.0) return 0.0;
  if (x === 1.0) return 1.0;

  const bt = Math.exp(
    gammln(a + b) - gammln(a) - gammln(b) + a * Math.log(x) + b * Math.log(1.0 - x)
  );

  if (x < (a + 1.0) / (a + b + 2.0)) {
    return (bt * betacf(a, b, x)) / a;
  } else {
    return 1.0 - (bt * betacf(b, a, 1.0 - x)) / b;
  }
}

// Incomplete Gamma Function for Chi-Square distribution p-values
function gammp(a: number, x: number): number {
  if (x <= 0.0) return 0.0;
  if (a <= 0.0) return 0.0;
  
  // Series approximation for P(a, x)
  let sum = 1.0 / a;
  let term = sum;
  for (let n = 1; n < 100; n++) {
    term *= x / (a + n);
    sum += term;
    if (Math.abs(term) < Math.abs(sum) * 1e-7) break;
  }
  return sum * Math.exp(-x + a * Math.log(x) - gammln(a));
}

export function chiSquarePValue(chi2: number, df: number): number {
  if (chi2 <= 0 || df <= 0) return 1.0;
  const p = 1.0 - gammp(df / 2.0, chi2 / 2.0);
  return Math.max(0.0, Math.min(1.0, p));
}

export function fDistPValue(f: number, df1: number, df2: number): number {
  if (f <= 0 || df1 <= 0 || df2 <= 0) return 1.0;
  const x = df2 / (df2 + df1 * f);
  const p = betai(df2 / 2.0, df1 / 2.0, x);
  return Math.max(0.0, Math.min(1.0, p));
}

export interface PhaseDistribution {
  phase: string;
  count: number;
  mean: number;
  median: number;
  std: number;
  min: number;
  q1: number;
  q3: number;
  max: number;
  winRate: number; // % of positive return days
  avgVolumeBillion: number;
}

export function computePhaseDistributions(data: Array<{ moonPhase: string | null; dailyReturn: number | null; volumeUsd: number | null }>): PhaseDistribution[] {
  const phases = [
    "New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous",
    "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent"
  ];

  return phases.map(phase => {
    const subset = data.filter(d => d.moonPhase === phase && d.dailyReturn !== null);
    const returns = subset.map(d => d.dailyReturn as number).sort((a, b) => a - b);
    const volumes = subset.map(d => (d.volumeUsd || 0) / 1e9);

    if (returns.length === 0) {
      return {
        phase,
        count: 0,
        mean: 0,
        median: 0,
        std: 0,
        min: 0,
        q1: 0,
        q3: 0,
        max: 0,
        winRate: 0,
        avgVolumeBillion: 0,
      };
    }

    const n = returns.length;
    const mean = returns.reduce((a, b) => a + b, 0) / n;
    const variance = returns.reduce((acc, r) => acc + Math.pow(r - mean, 2), 0) / (n - 1 || 1);
    const std = Math.sqrt(variance);

    const median = n % 2 === 0 ? (returns[n / 2 - 1] + returns[n / 2]) / 2 : returns[Math.floor(n / 2)];
    const q1 = returns[Math.floor(n * 0.25)];
    const q3 = returns[Math.floor(n * 0.75)];
    const winCount = returns.filter(r => r > 0).length;
    const avgVol = volumes.length ? volumes.reduce((a, b) => a + b, 0) / volumes.length : 0;

    return {
      phase,
      count: n,
      mean: Math.round(mean * 1000) / 1000,
      median: Math.round(median * 1000) / 1000,
      std: Math.round(std * 1000) / 1000,
      min: Math.round(returns[0] * 100) / 100,
      q1: Math.round(q1 * 100) / 100,
      q3: Math.round(q3 * 100) / 100,
      max: Math.round(returns[n - 1] * 100) / 100,
      winRate: Math.round((winCount / n) * 1000) / 10,
      avgVolumeBillion: Math.round(avgVol * 100) / 100,
    };
  });
}

export interface AnovaResult {
  fStatistic: number;
  pValue: number;
  dfBetween: number;
  dfWithin: number;
  isSignificant: boolean; // p < 0.05
  interpretation: string;
}

export function computeANOVA(data: Array<{ moonPhase: string | null; dailyReturn: number | null }>): AnovaResult {
  const phases = [
    "New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous",
    "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent"
  ];

  const groups = phases.map(p => data.filter(d => d.moonPhase === p && d.dailyReturn !== null).map(d => d.dailyReturn as number));
  const validGroups = groups.filter(g => g.length > 1);
  const k = validGroups.length;
  const nTotal = validGroups.reduce((acc, g) => acc + g.length, 0);

  if (k < 2 || nTotal <= k) {
    return {
      fStatistic: 0,
      pValue: 1,
      dfBetween: 0,
      dfWithin: 0,
      isSignificant: false,
      interpretation: "Insufficient sample size to compute ANOVA."
    };
  }

  const allReturns = validGroups.flat();
  const grandMean = allReturns.reduce((a, b) => a + b, 0) / nTotal;

  let ssb = 0;
  let ssw = 0;

  for (const group of validGroups) {
    const gMean = group.reduce((a, b) => a + b, 0) / group.length;
    ssb += group.length * Math.pow(gMean - grandMean, 2);
    for (const val of group) {
      ssw += Math.pow(val - gMean, 2);
    }
  }

  const dfBetween = k - 1;
  const dfWithin = nTotal - k;
  const msb = ssb / dfBetween;
  const msw = ssw / (dfWithin || 1);
  const fStatistic = msb / (msw || 1);
  const pValue = fDistPValue(fStatistic, dfBetween, dfWithin);
  const isSignificant = pValue < 0.05;

  const interpretation = isSignificant
    ? `Reject H0 (p = ${pValue.toFixed(4)} < 0.05). Significant variance in returns across lunar phases.`
    : `Fail to Reject H0 (p = ${pValue.toFixed(4)} > 0.05). Returns across lunar phases are statistically indistinguishable from random noise.`;

  return {
    fStatistic: Math.round(fStatistic * 1000) / 1000,
    pValue: Math.round(pValue * 10000) / 10000,
    dfBetween,
    dfWithin,
    isSignificant,
    interpretation
  };
}

export interface KruskalWallisResult {
  hStatistic: number;
  pValue: number;
  df: number;
  isSignificant: boolean;
  interpretation: string;
}

export function computeKruskalWallis(data: Array<{ moonPhase: string | null; dailyReturn: number | null }>): KruskalWallisResult {
  const filtered = data
    .filter(d => d.moonPhase && d.dailyReturn !== null)
    .map(d => ({ phase: d.moonPhase as string, ret: d.dailyReturn as number }));

  const n = filtered.length;
  if (n < 10) {
    return {
      hStatistic: 0,
      pValue: 1,
      df: 7,
      isSignificant: false,
      interpretation: "Insufficient sample size for Kruskal-Wallis test."
    };
  }

  // Sort and assign fractional ranks
  const sorted = [...filtered].sort((a, b) => a.ret - b.ret);
  const ranks: number[] = new Array(n);
  let i = 0;
  while (i < n) {
    let j = i;
    while (j < n - 1 && sorted[j].ret === sorted[j + 1].ret) {
      j++;
    }
    const avgRank = (i + 1 + j + 1) / 2.0;
    for (let k = i; k <= j; k++) {
      ranks[k] = avgRank;
    }
    i = j + 1;
  }

  // Sum of ranks per phase group
  const phaseRanks: Record<string, { sum: number; count: number }> = {};
  for (let idx = 0; idx < n; idx++) {
    const p = sorted[idx].phase;
    if (!phaseRanks[p]) phaseRanks[p] = { sum: 0, count: 0 };
    phaseRanks[p].sum += ranks[idx];
    phaseRanks[p].count += 1;
  }

  const k = Object.keys(phaseRanks).length;
  const df = k - 1;

  let sumTerm = 0;
  for (const p in phaseRanks) {
    const { sum, count } = phaseRanks[p];
    if (count > 0) {
      sumTerm += Math.pow(sum, 2) / count;
    }
  }

  const hStatistic = (12.0 / (n * (n + 1))) * sumTerm - 3.0 * (n + 1);
  const pValue = chiSquarePValue(Math.max(0, hStatistic), df);
  const isSignificant = pValue < 0.05;

  const interpretation = isSignificant
    ? `Reject H0 (p = ${pValue.toFixed(4)} < 0.05). Non-parametric test indicates non-identical return distributions across phases.`
    : `Fail to Reject H0 (p = ${pValue.toFixed(4)} > 0.05). Median ranks do not significantly differ across lunar phases.`;

  return {
    hStatistic: Math.round(hStatistic * 1000) / 1000,
    pValue: Math.round(pValue * 10000) / 10000,
    df,
    isSignificant,
    interpretation
  };
}

export interface StrategyMetrics {
  name: string;
  cumulativeReturnPct: number;
  cagrPct: number;
  annualizedVolPct: number;
  sharpeRatio: number;
  sortinoRatio: number;
  maxDrawdownPct: number;
  calmarRatio: number;
  winRatePct: number;
}

export function computeStrategyComparison(
  data: Array<{ date: Date | string; moonPhase: string | null; dailyReturn: number | null }>
): { buyAndHold: StrategyMetrics; lunarStrategy: StrategyMetrics; lunarFriction: StrategyMetrics } {
  if (data.length < 2) {
    const empty: StrategyMetrics = {
      name: "",
      cumulativeReturnPct: 0,
      cagrPct: 0,
      annualizedVolPct: 0,
      sharpeRatio: 0,
      sortinoRatio: 0,
      maxDrawdownPct: 0,
      calmarRatio: 0,
      winRatePct: 0
    };
    return { buyAndHold: { ...empty, name: "Buy & Hold" }, lunarStrategy: { ...empty, name: "Lunar (Gross)" }, lunarFriction: { ...empty, name: "Lunar (Net Fees)" } };
  }

  const rFreeDaily = 0.025 / 365.0; // 2.5% annualized risk-free rate
  const feePerTrade = 0.001; // 0.10% taker fee per rebalance switch

  let bhEquity = 1.0;
  let lsGrossEquity = 1.0;
  let lsNetEquity = 1.0;

  const bhEquities = [1.0];
  const lsGrossEquities = [1.0];
  const lsNetEquities = [1.0];

  const bhDailyReturns: number[] = [];
  const lsGrossDailyReturns: number[] = [];
  const lsNetDailyReturns: number[] = [];

  let inMarket = false;

  for (let i = 1; i < data.length; i++) {
    const d = data[i];
    const rPct = d.dailyReturn || 0;
    const rDec = rPct / 100.0;

    // Buy & Hold
    bhEquity *= (1 + rDec);
    bhEquities.push(bhEquity);
    bhDailyReturns.push(rDec);

    // Lunar Strategy: Long during Waxing (New Moon, Waxing Crescent, First Quarter, Waxing Gibbous)
    const isWaxing = d.moonPhase?.includes("Waxing") || d.moonPhase === "New Moon" || d.moonPhase === "First Quarter";

    // Track state change for fees
    let feeDeduction = 0;
    if (isWaxing !== inMarket) {
      inMarket = isWaxing;
      feeDeduction = feePerTrade; // paid when entering or exiting
    }

    if (isWaxing) {
      lsGrossEquity *= (1 + rDec);
      lsNetEquity *= (1 + rDec - feeDeduction);
      lsGrossDailyReturns.push(rDec);
      lsNetDailyReturns.push(rDec - feeDeduction);
    } else {
      if (feeDeduction > 0) {
        lsNetEquity *= (1 - feeDeduction);
      }
      lsGrossEquities.push(lsGrossEquity);
      lsNetEquities.push(lsNetEquity);
      lsGrossDailyReturns.push(0);
      lsNetDailyReturns.push(-feeDeduction);
    }

    lsGrossEquities.push(lsGrossEquity);
    lsNetEquities.push(lsNetEquity);
  }

  const years = Math.max(1, data.length / 365.25);

  function calcMetrics(name: string, equities: number[], returns: number[]): StrategyMetrics {
    const finalEq = equities[equities.length - 1];
    const cumRet = (finalEq - 1) * 100.0;
    const cagr = (Math.pow(finalEq, 1 / years) - 1) * 100.0;

    const meanR = returns.reduce((a, b) => a + b, 0) / returns.length;
    const variance = returns.reduce((a, b) => a + Math.pow(b - meanR, 2), 0) / (returns.length - 1 || 1);
    const dailyStd = Math.sqrt(variance);
    const annVol = dailyStd * Math.sqrt(365) * 100.0;

    // Sharpe Ratio
    const excessDaily = meanR - rFreeDaily;
    const sharpe = dailyStd > 0 ? (excessDaily / dailyStd) * Math.sqrt(365) : 0;

    // Sortino Ratio (Downside deviation)
    const downsideReturns = returns.filter(r => r < rFreeDaily);
    const downsideVar = downsideReturns.length
      ? downsideReturns.reduce((a, b) => a + Math.pow(b - rFreeDaily, 2), 0) / returns.length
      : 1e-6;
    const downsideStd = Math.sqrt(downsideVar);
    const sortino = downsideStd > 0 ? (excessDaily / downsideStd) * Math.sqrt(365) : 0;

    // Maximum Drawdown
    let peak = equities[0];
    let maxDd = 0;
    for (const eq of equities) {
      if (eq > peak) peak = eq;
      const dd = (peak - eq) / peak;
      if (dd > maxDd) maxDd = dd;
    }
    const maxDdPct = maxDd * 100.0;
    const calmar = maxDdPct > 0 ? cagr / maxDdPct : 0;
    const winDays = returns.filter(r => r > 0).length;
    const activeDays = returns.filter(r => r !== 0).length || 1;
    const winRate = (winDays / activeDays) * 100.0;

    return {
      name,
      cumulativeReturnPct: Math.round(cumRet * 10) / 10,
      cagrPct: Math.round(cagr * 10) / 10,
      annualizedVolPct: Math.round(annVol * 10) / 10,
      sharpeRatio: Math.round(sharpe * 100) / 100,
      sortinoRatio: Math.round(sortino * 100) / 100,
      maxDrawdownPct: Math.round(maxDdPct * 10) / 10,
      calmarRatio: Math.round(calmar * 100) / 100,
      winRatePct: Math.round(winRate * 10) / 10
    };
  }

  return {
    buyAndHold: calcMetrics("Buy & Hold Benchmark", bhEquities, bhDailyReturns),
    lunarStrategy: calcMetrics("Lunar Strategy (Gross)", lsGrossEquities, lsGrossDailyReturns),
    lunarFriction: calcMetrics("Lunar Strategy (Net 0.1% Fees)", lsNetEquities, lsNetDailyReturns)
  };
}
