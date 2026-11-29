import { NextResponse } from "next/server";
import { getMarketData, getMarketDataCount, getLatestMarketRecord } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const range = searchParams.get("range") || "ALL";
    const limit = searchParams.get("limit") ? parseInt(searchParams.get("limit")!) : undefined;

    let dateFilter: { gte?: Date } | undefined = undefined;
    const now = new Date();

    if (range === "30D") {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(now.getDate() - 30);
      dateFilter = { gte: thirtyDaysAgo };
    } else if (range === "1Y") {
      const oneYearAgo = new Date();
      oneYearAgo.setFullYear(now.getFullYear() - 1);
      dateFilter = { gte: oneYearAgo };
    } else if (range === "5Y") {
      const fiveYearsAgo = new Date();
      fiveYearsAgo.setFullYear(now.getFullYear() - 5);
      dateFilter = { gte: fiveYearsAgo };
    }

    let data = await getMarketData(dateFilter ? { date: dateFilter } : undefined);

    if (limit && limit > 0) {
      data = data.slice(-limit);
    }

    return NextResponse.json({
      meta: {
        totalVerifiedDays: data.length,
        range,
        earliestDate: data.length > 0 ? data[0].date : null,
        latestDate: data.length > 0 ? data[data.length - 1].date : null,
        datasetSource: "Yahoo Finance (BTC-USD) + Jean Meeus Astronomical Lunar Ephemeris",
        author: "Roger Garcia",
      },
      data,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: "Failed to retrieve market data", details: error.message },
      { status: 500 }
    );
  }
}
