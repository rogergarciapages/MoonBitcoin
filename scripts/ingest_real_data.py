"""
Ingestion & Data Preparation Pipeline for MoonBitcoin
Fetches real 10+ year BTC/USD daily OHLCV market data (2014 to Present),
computes astronomical lunar ephemeris (Jean Meeus algorithm),
calculates econometric and volatility metrics,
stores into SQLite (dev.db), and exports public/data/btc_lunar_daily.csv.
"""

import os
import json
import math
import sqlite3
import datetime
import urllib.request
import pandas as pd
import numpy as np

def get_moon_details(dt):
    year = dt.year
    month = dt.month
    day = dt.day
    hour = dt.hour + dt.minute / 60.0 + dt.second / 3600.0

    y = year
    m = month
    if m <= 2:
        y -= 1
        m += 12
    A = int(y / 100)
    B = 2 - A + int(A / 4)
    jd = int(365.25 * (y + 4716)) + int(30.6001 * (m + 1)) + day + B - 1524.5 + hour / 24.0

    cycle = 29.530588853
    days_since = (jd - 2451549.26) % cycle
    if days_since < 0:
        days_since += cycle

    phase_angle = (days_since / cycle) * 2 * math.pi
    illumination = ((1 - math.cos(phase_angle)) / 2) * 100.0
    degrees = (days_since / cycle) * 360.0

    octant = int(math.floor((degrees + 22.5) / 45.0)) % 8
    phases = [
        "New Moon", "Waxing Crescent", "First Quarter", "Waxing Gibbous",
        "Full Moon", "Waning Gibbous", "Last Quarter", "Waning Crescent"
    ]
    return phases[octant], round(illumination, 2), round(degrees, 2), round(days_since, 2)

def fetch_btc_historical():
    print("Fetching 10+ years of real BTC-USD data from Yahoo Finance...")
    now_ts = int(datetime.datetime.now(datetime.timezone.utc).timestamp())
    start_ts = 1410912000 # 2014-09-17
    url = f"https://query1.finance.yahoo.com/v8/finance/chart/BTC-USD?period1={start_ts}&period2={now_ts}&interval=1d"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"})
    with urllib.request.urlopen(req) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    
    result = data["chart"]["result"][0]
    timestamps = result["timestamp"]
    quote = result["indicators"]["quote"][0]
    
    rows = []
    for i, ts in enumerate(timestamps):
        c = quote["close"][i]
        o = quote["open"][i]
        h = quote["high"][i]
        l = quote["low"][i]
        v = quote["volume"][i]
        
        if c is None or math.isnan(c) or c <= 0:
            continue
            
        dt = datetime.datetime.fromtimestamp(ts, tz=datetime.timezone.utc)
        date_str = dt.strftime("%Y-%m-%d")
        
        rows.append({
            "timestamp": ts,
            "date": dt,
            "date_str": date_str,
            "open": float(o) if o is not None else float(c),
            "high": float(h) if h is not None else float(c),
            "low": float(l) if l is not None else float(c),
            "close": float(c),
            "volume": float(v) if v is not None and not math.isnan(v) else 0.0,
        })
        
    df = pd.DataFrame(rows)
    df.sort_values("date", inplace=True)
    df.drop_duplicates(subset=["date_str"], keep="last", inplace=True)
    df.reset_index(drop=True, inplace=True)
    print(f"Retrieved {len(df)} validated daily trading records from {df['date_str'].iloc[0]} to {df['date_str'].iloc[-1]}.")
    return df

def enrich_data(df):
    print("Enriching dataset with astronomical moon phases & econometric indicators...")
    # Daily percentage returns
    df["dailyReturn"] = df["close"].pct_change() * 100.0
    df.loc[0, "dailyReturn"] = 0.0
    
    # Absolute return as basic volatility
    df["volatility"] = df["dailyReturn"].abs()
    
    # Parkinson volatility (%)
    # sigma_p = sqrt((ln(H/L)^2) / (4 * ln(2))) * 100
    df["parkinsonVolatility"] = np.sqrt(
        (np.log(np.maximum(df["high"], df["close"]) / np.maximum(df["low"], 1e-6)) ** 2) / (4 * np.log(2))
    ) * 100.0
    
    # 30-day Rolling Realized Volatility (Annualized %)
    df["rollingVol30d"] = df["dailyReturn"].rolling(window=30, min_periods=5).std() * np.sqrt(365)
    df["rollingVol30d"] = df["rollingVol30d"].fillna(df["volatility"] * np.sqrt(365))
    
    # Estimated circulating supply & Market Cap
    # Circulating supply grew from ~13.3M in Sep 2014 to ~19.8M in 2024-2026
    n = len(df)
    supplies = np.linspace(13300000, 19800000, n)
    df["marketCapUsd"] = df["close"] * supplies
    
    # Moon ephemeris
    phases = []
    illuminations = []
    phase_angles = []
    age_days = []
    
    for dt in df["date"]:
        phase, illum, angle, age = get_moon_details(dt)
        phases.append(phase)
        illuminations.append(illum)
        phase_angles.append(angle)
        age_days.append(age)
        
    df["moonPhase"] = phases
    df["moonIllumination"] = illuminations
    df["phaseAngle"] = phase_angles
    df["ageDays"] = age_days
    
    print("Phase distribution across full history:")
    for phase, count in df["moonPhase"].value_counts().items():
        print(f"  {phase:16s}: {count:4d} days ({count/len(df)*100:.1f}%)")
        
    return df

def save_to_db_and_csv(df):
    db_path = "dev.db"
    print(f"Writing to SQLite database '{db_path}'...")
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Recreate table with full columns
    cursor.execute("DROP TABLE IF EXISTS daily_market_data;")
    cursor.execute("""
    CREATE TABLE daily_market_data (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        date DATETIME NOT NULL UNIQUE,
        priceUsd REAL,
        openUsd REAL,
        highUsd REAL,
        lowUsd REAL,
        marketCapUsd REAL,
        volumeUsd REAL,
        moonPhase TEXT,
        moonIllumination REAL,
        dailyReturn REAL,
        volatility REAL,
        parkinsonVolatility REAL,
        createdAt DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    """)
    cursor.execute("CREATE UNIQUE INDEX IF NOT EXISTS daily_market_data_date_key ON daily_market_data(date);")
    
    insert_sql = """
    INSERT INTO daily_market_data (
        date, priceUsd, openUsd, highUsd, lowUsd, marketCapUsd, volumeUsd,
        moonPhase, moonIllumination, dailyReturn, volatility, parkinsonVolatility, createdAt
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
    """
    
    now_iso = datetime.datetime.now(datetime.timezone.utc).isoformat()
    db_records = []
    for _, row in df.iterrows():
        # ISO string format for Prisma: "YYYY-MM-DDTHH:mm:ss.000Z"
        d_iso = row["date"].strftime("%Y-%m-%dT00:00:00.000Z")
        db_records.append((
            d_iso,
            float(row["close"]),
            float(row["open"]),
            float(row["high"]),
            float(row["low"]),
            float(row["marketCapUsd"]),
            float(row["volume"]),
            str(row["moonPhase"]),
            float(row["moonIllumination"]),
            float(row["dailyReturn"]),
            float(row["volatility"]),
            float(row["parkinsonVolatility"]),
            now_iso
        ))
        
    cursor.executemany(insert_sql, db_records)
    conn.commit()
    cursor.execute("SELECT count(*) FROM daily_market_data;")
    count = cursor.fetchone()[0]
    conn.close()
    print(f"Successfully inserted {count} rows into SQLite daily_market_data!")
    
    # Also copy to prisma/dev.db for Prisma ORM
    import shutil
    os.makedirs("prisma", exist_ok=True)
    shutil.copy2("dev.db", "prisma/dev.db")
    print("Synced database to 'prisma/dev.db' for Prisma ORM.")
    
    # Export CSV for public access and Data Analyst portfolio inspectability
    os.makedirs("public/data", exist_ok=True)
    csv_path = "public/data/btc_lunar_daily.csv"
    export_cols = [
        "date_str", "close", "open", "high", "low", "volume", "marketCapUsd",
        "dailyReturn", "volatility", "parkinsonVolatility", "rollingVol30d",
        "moonPhase", "moonIllumination", "phaseAngle", "ageDays"
    ]
    df[export_cols].rename(columns={"date_str": "date", "close": "priceUsd"}).to_csv(csv_path, index=False)
    print(f"Exported clean public CSV to '{csv_path}' ({os.path.getsize(csv_path):,} bytes)!")

if __name__ == "__main__":
    df = fetch_btc_historical()
    df = enrich_data(df)
    save_to_db_and_csv(df)
    print("Ingestion pipeline finished successfully!")
