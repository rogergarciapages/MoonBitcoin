# 🌑 MoonBitcoin: Quantitative Econometrics & The Lunar Hypothesis

[![GitHub stars](https://img.shields.io/github/stars/rogergarciapages/MoonBitcoin?style=for-the-badge&color=FFC31C&labelColor=000000)](https://github.com/rogergarciapages/MoonBitcoin/stargazers)
[![Python 3.13](https://img.shields.io/badge/Python-3.13-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![Next.js 16](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=next.js)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](https://opensource.org/licenses/MIT)

> **"In God we trust. All others must bring data." — W. Edwards Deming**  
> An empirical quantitative study evaluating the **Lunar Hypothesis in Bitcoin** across **10+ years of verified daily trading history (2014–Present, N = 4,450+ days)** using astronomical ephemeris, parametric ANOVA, non-parametric rank tests, and friction-adjusted strategy backtesting.

---

![MoonBitcoin Analytics Platform](image.png)

## 📌 Executive Abstract

In cryptocurrency folklore and behavioral finance forums, the **"Lunar Hypothesis"** claims that Bitcoin experiences outsized bullish momentum during waxing phases and sharp corrections or heightened volatility during waning or full moon phases.

This project delivers an **intellectually honest, academic-grade empirical investigation**. By unifying verified historical BTC-USD daily OHLCV market data with exact astronomical calculations (Jean Meeus algorithm), the platform tests whether observed lunar return clusters represent genuine exploitable alpha or merely **spurious correlation and p-hacking noise**.

---

## 🔬 Core Econometric Findings (Summary Table)

| Test / Metric | Result | Null Hypothesis ($H_0$) | Statistical Interpretation |
| :--- | :--- | :--- | :--- |
| **One-Way ANOVA** | $F = 0.2223, p = 0.9803$ | $\mu_1 = \mu_2 = \dots = \mu_8$ | **Fail to Reject $H_0$**. Variance between lunar phases is lower than random within-phase variation. |
| **Kruskal-Wallis $H$-Test** | $H = 5.860, p = 0.5562$ | Median ranks identical | **Fail to Reject $H_0$**. Non-parametric test confirms returns do not diverge across phases. |
| **Waxing vs. Waning Mean Return** | $+0.143\%$ vs $+0.194\%$ | No directional bias | **Myth Debunked**. Over 12 years, Waning phases had slightly *higher* average daily returns than Waxing phases. |
| **12-Month Pearson Correlation** | $r \approx 0.02 - 0.14$ | $r = 0$ | Statistically weak linear correlation between lunar brightness and daily returns. |

### 📈 Risk-Adjusted Strategy Backtest

| Strategy | Cumulative Return | CAGR | Ann. Volatility ($\sigma$) | Sharpe Ratio ($R_f=2.5\%$) | Sortino Ratio | Max Drawdown | Win Rate |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Buy & Hold Benchmark** | **+12,699.4%** | **48.8%** | 65.8% | **0.90** | **1.32** | -83.4% | 52.3% |
| **Lunar Strategy (Gross)** | +671.4% | 18.2% | 43.3% | 0.55 | 0.79 | -76.2% | 52.0% |
| **Lunar Strategy (Net 0.1% Fees)** | +470.3% | 15.3% | 43.3% | 0.49 | 0.71 | -77.1% | 48.6% |

> **Key Quantitative Takeaway**: Staying out of the market during waning phases incurs severe **time-out-of-market drag**, missing the parabolic compounding of Bitcoin's greatest upside sessions. Frequent rebalancing (24–25 cycle switches per year) causes substantial **frictional erosion**, reducing gross returns by nearly 30% while offering no meaningful drawdown protection.

---

## 🏗️ Repository Architecture

```
MoonBitcoin/
├── notebooks/                                 # Reproducible Data Science Artifacts
│   ├── lunar_bitcoin_econometric_study.ipynb  # Interactive Jupyter Notebook (LaTeX, Plots, EDA)
│   └── run_analysis.py                        # Standalone Python CLI analysis runner
├── scripts/
│   ├── ingest_real_data.py                    # ETL pipeline: Fetches 10Y Yahoo Finance & computes Meeus lunar ephemeris
│   └── build_notebook.py                      # Programmatic notebook generator
├── public/data/
│   └── btc_lunar_daily.csv                    # Clean, unified open dataset (4,450+ verified rows)
├── prisma/
│   ├── schema.prisma                          # SQLite database schema with indexes
│   └── dev.db                                 # Synchronized SQLite database
├── src/
│   ├── app/
│   │   ├── page.tsx                           # Dynamic Landing Page (live DB queries & KPIs)
│   │   ├── analytics/page.tsx                 # Full Econometric & Hypothesis Testing Dashboard
│   │   └── blog/                              # Research methodology & analysis articles
│   ├── components/                            # Modular UI & Recharts visualization components
│   └── lib/
│       ├── moon.ts                            # Astronomical Jean Meeus ephemeris engine
│       ├── statistics.ts                      # ANOVA, Kruskal-Wallis, Sharpe/Sortino/MDD algorithms
│       └── prisma.ts                          # Prisma Client instance
```

---

## 🛠️ Quick Start

### 1. Prerequisites
- **Node.js**: v18+ (Node 22 recommended)
- **Python**: 3.10+ (with `pandas` and `numpy`)

### 2. Installation
```bash
# Clone the repository
git clone https://github.com/rogergarciapages/MoonBitcoin.git
cd MoonBitcoin

# Install dependencies
npm install

# Setup SQLite database environment
cp .env.example .env
npx prisma generate
```

### 3. Run Ingestion & Data Verification
```bash
# Ingest 10+ years of verified daily BTC-USD data and astronomical ephemeris
python scripts/ingest_real_data.py
```

### 4. Run the Statistical Analysis
```bash
# Execute standalone econometric test runner in your terminal
python notebooks/run_analysis.py

# Or explore the interactive Jupyter Notebook:
jupyter notebook notebooks/lunar_bitcoin_econometric_study.ipynb
```

### 5. Launch the Web Application
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the live dashboard.

---

## 📐 Data Methodology

1. **Market Data Sourcing**: Daily OHLCV price series sourced via Yahoo Finance / CoinGecko APIs from September 17, 2014 to present.
2. **Astronomical Ephemeris**: Julian Day Number ($JD$) calculation based on the Jean Meeus algorithm with reference New Moon epoch (Jan 6, 2000, 18:14 UTC; synodic constant = 29.530588853 days). Illumination percentage computed via cosine phase angle projection:
   $$k = \frac{1 - \cos(\theta)}{2} \times 100\%$$
3. **Volatility Estimator**: In addition to standard close-to-close volatility $|R_t|$, the pipeline computes **Parkinson Realized Volatility**:
   $$\sigma_{\text{Parkinson}} = \sqrt{\frac{(\ln(H_t) - \ln(L_t))^2}{4 \ln(2)}} \times 100\%$$
   which leverages intraday extremes and is over $5\times$ more statistically efficient than close-to-close returns.

---

## ⚖️ Intellectual Honesty & Disclaimer

This project is strictly for **academic, educational, and portfolio evaluation purposes**. It does not constitute investment or financial advice. The conclusions demonstrate the critical role of hypothesis testing and risk-adjusted metrics in filtering out noise from financial time-series.

---

## 👨‍💻 Author

**Roger Garcia**  
- GitHub: [@rogergarciapages](https://github.com/rogergarciapages)  
- Focus: Data Analytics • Quantitative Research • Econometric Modeling
