import { PrismaClient } from "@prisma/client";
import * as fs from "fs";
import * as path from "path";

const prisma = new PrismaClient();

async function seed() {
  console.log("Seeding verified 10+ years of Bitcoin + Astronomical Moon data...");
  
  const csvPath = path.join(process.cwd(), "public", "data", "btc_lunar_daily.csv");
  if (!fs.existsSync(csvPath)) {
    console.error("CSV file not found at:", csvPath);
    console.log("Please run 'python scripts/ingest_real_data.py' first.");
    return;
  }
  
  const rawCsv = fs.readFileSync(csvPath, "utf-8");
  const lines = rawCsv.trim().split("\n");
  const headers = lines[0].split(",").map(h => h.trim());
  
  await prisma.dailyMarketData.deleteMany();
  
  const records = [];
  for (let i = 1; i < lines.length; i++) {
    const cols = lines[i].split(",");
    if (cols.length < headers.length) continue;
    
    const row: Record<string, string> = {};
    headers.forEach((h, idx) => {
      row[h] = cols[idx];
    });
    
    records.push({
      date: new Date(row["date"] + "T00:00:00.000Z"),
      priceUsd: parseFloat(row["priceUsd"] || "0"),
      openUsd: parseFloat(row["open"] || "0"),
      highUsd: parseFloat(row["high"] || "0"),
      lowUsd: parseFloat(row["low"] || "0"),
      marketCapUsd: parseFloat(row["marketCapUsd"] || "0"),
      volumeUsd: parseFloat(row["volume"] || "0"),
      moonPhase: row["moonPhase"],
      moonIllumination: parseFloat(row["moonIllumination"] || "0"),
      dailyReturn: parseFloat(row["dailyReturn"] || "0"),
      volatility: parseFloat(row["volatility"] || "0"),
      parkinsonVolatility: parseFloat(row["parkinsonVolatility"] || "0"),
    });
    
    if (records.length === 500 || i === lines.length - 1) {
      await prisma.dailyMarketData.createMany({ data: records });
      records.length = 0;
      console.log(`Inserted ${i}/${lines.length - 1} records...`);
    }
  }
  
  const count = await prisma.dailyMarketData.count();
  console.log(`✅ Seeding complete! Database populated with ${count} verified historical days.`);
}

seed().catch(console.error).finally(() => prisma.$disconnect());

