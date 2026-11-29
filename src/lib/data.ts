import fs from "fs";
import path from "path";
import { prisma } from "./prisma";

export interface DailyMarketRecord {
  id: number;
  date: Date;
  priceUsd: number | null;
  openUsd: number | null;
  highUsd: number | null;
  lowUsd: number | null;
  marketCapUsd: number | null;
  volumeUsd: number | null;
  moonPhase: string | null;
  moonIllumination: number | null;
  dailyReturn: number | null;
  volatility: number | null;
  parkinsonVolatility: number | null;
  createdAt: Date;
}

let cachedCsvData: DailyMarketRecord[] | null = null;

export function loadDataFromCsv(): DailyMarketRecord[] {
  if (cachedCsvData && cachedCsvData.length > 0) {
    return cachedCsvData;
  }

  const csvCandidates = [
    path.resolve(process.cwd(), "public", "data", "btc_lunar_daily.csv"),
    path.resolve(process.cwd(), ".next", "server", "public", "data", "btc_lunar_daily.csv"),
    path.resolve(__dirname, "..", "..", "public", "data", "btc_lunar_daily.csv"),
    path.resolve(__dirname, "..", "..", "..", "public", "data", "btc_lunar_daily.csv"),
  ];

  let csvPath = "";
  for (const candidate of csvCandidates) {
    if (fs.existsSync(candidate)) {
      csvPath = candidate;
      break;
    }
  }

  if (!csvPath) {
    console.error("[Data Engine] btc_lunar_daily.csv not found in candidates:", csvCandidates);
    return [];
  }

  try {
    const content = fs.readFileSync(csvPath, "utf8");
    const lines = content.trim().split("\n");
    if (lines.length <= 1) return [];

    const records: DailyMarketRecord[] = [];
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      const cols = line.split(",");
      records.push({
        id: i,
        date: new Date(cols[0] + "T00:00:00.000Z"),
        priceUsd: parseFloat(cols[1]) || null,
        openUsd: parseFloat(cols[2]) || null,
        highUsd: parseFloat(cols[3]) || null,
        lowUsd: parseFloat(cols[4]) || null,
        volumeUsd: parseFloat(cols[5]) || null,
        marketCapUsd: parseFloat(cols[6]) || null,
        dailyReturn: parseFloat(cols[7]) || 0,
        volatility: parseFloat(cols[8]) || 0,
        parkinsonVolatility: parseFloat(cols[9]) || 0,
        moonPhase: cols[11] || null,
        moonIllumination: parseFloat(cols[12]) || 0,
        createdAt: new Date(cols[0] + "T00:00:00.000Z"),
      });
    }

    records.sort((a, b) => a.date.getTime() - b.date.getTime());
    cachedCsvData = records;
    console.log(`[Data Engine] Loaded ${records.length} verified trading days from CSV dataset: ${csvPath}`);
    return records;
  } catch (err) {
    console.error("[Data Engine] Failed to parse CSV dataset:", err);
    return [];
  }
}

export async function getMarketData(filter?: { date?: { gte?: Date } }): Promise<DailyMarketRecord[]> {
  try {
    const data = await prisma.dailyMarketData.findMany({
      where: filter?.date ? { date: filter.date } : undefined,
      orderBy: { date: "asc" },
    });

    if (data && data.length > 0) {
      return data;
    }
    console.warn("[Data Engine] Prisma returned 0 records. Falling back to bundled CSV dataset...");
  } catch (err: any) {
    console.warn("[Data Engine] Prisma query error:", err?.message, "Falling back to bundled CSV dataset...");
  }

  // Graceful fallback to bundled verified CSV
  const allCsv = loadDataFromCsv();
  if (!filter?.date?.gte) {
    return allCsv;
  }

  const gteTime = filter.date.gte.getTime();
  const filtered = allCsv.filter((d) => d.date.getTime() >= gteTime);
  if (filtered.length > 0) {
    return filtered;
  }

  // If clock drift caused 0 matches, slice by day count
  const daysDiff = Math.round((Date.now() - gteTime) / (1000 * 60 * 60 * 24));
  if (daysDiff > 0) {
    return allCsv.slice(-Math.min(daysDiff, allCsv.length));
  }

  return allCsv;
}

export async function getMarketDataCount(): Promise<number> {
  try {
    const count = await prisma.dailyMarketData.count();
    if (count > 0) return count;
  } catch (err: any) {
    console.warn("[Data Engine] Prisma count error:", err?.message);
  }

  return loadDataFromCsv().length;
}

export async function getLatestMarketRecord(): Promise<DailyMarketRecord | null> {
  try {
    const latest = await prisma.dailyMarketData.findFirst({
      orderBy: { date: "desc" },
    });
    if (latest) return latest;
  } catch (err: any) {
    console.warn("[Data Engine] Prisma findFirst error:", err?.message);
  }

  const allCsv = loadDataFromCsv();
  return allCsv.length > 0 ? allCsv[allCsv.length - 1] : null;
}
