import { NextResponse } from "next/server";
import { getVideos } from "@/lib/youtube";
import { groupByWeek } from "@/lib/weeks";

export const revalidate = 1800; // 30 minutos

export async function GET() {
  try {
    const { items, channelId, source } = await getVideos();
    const grouped = groupByWeek(items);
    return NextResponse.json({
      ok: true,
      source,
      channelId,
      total: items.length,
      weeks: grouped.length,
      groups: grouped,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Error desconocido";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
