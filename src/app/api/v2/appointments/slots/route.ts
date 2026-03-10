import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getJSON, listKeys } from "@/lib/s3-store";

type Appointment = { date: string; timeSlot: string; status: string };

function to12h(h: number, m: number) {
  const ampm = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  const mm = String(m).padStart(2, "0");
  return `${hour12}:${mm} ${ampm}`;
}

function parseDuration(value: string | null, fallback: number) {
  const n = value ? Number(value) : fallback;
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

export async function GET(req: NextRequest) {
  const auth = requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const url = new URL(req.url);
    const date = url.searchParams.get("date");
    if (!date) return NextResponse.json({ error: "date is required" }, { status: 400 });

    const duration = parseDuration(url.searchParams.get("duration"), 30);

    const allSlots: string[] = [];
    // 09:00 to 18:00
    let minutes = 9 * 60;
    const end = 18 * 60;
    while (minutes < end) {
      const h = Math.floor(minutes / 60);
      const m = minutes % 60;
      allSlots.push(to12h(h, m));
      minutes += duration;
    }

    const keys = (await listKeys("appointments/")).filter((k) => k.endsWith(".json"));
    const bookedSlots = new Set<string>();
    for (const key of keys) {
      const ap = await getJSON<Appointment>(key);
      if (ap && ap.date === date && ap.status === "SCHEDULED") bookedSlots.add(ap.timeSlot);
    }

    const availableSlots = allSlots.filter((s) => !bookedSlots.has(s));
    return NextResponse.json(
      { allSlots, bookedSlots: Array.from(bookedSlots), availableSlots },
      { status: 200 },
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to get slots" },
      { status: 500 },
    );
  }
}

