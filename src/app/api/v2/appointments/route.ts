import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { generateId, getJSON, listKeys, putJSON } from "@/lib/s3-store";

type Appointment = {
  appointmentId: string;
  patientId: string;
  patientName: string;
  patientPhone: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g. "10:00 AM"
  duration: number;
  type: string;
  status: string;
  chiefComplaint: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
};

function isPastDate(dateStr: string) {
  const today = new Date();
  const d = new Date(`${dateStr}T00:00:00`);
  today.setHours(0, 0, 0, 0);
  return d.getTime() < today.getTime();
}

export async function GET(req: NextRequest) {
  const auth = requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const url = new URL(req.url);
    const patientId = url.searchParams.get("patientId")?.trim() || null;
    const date = url.searchParams.get("date")?.trim() || null;
    const status = url.searchParams.get("status")?.trim() || null;
    const todayOnly = url.searchParams.get("today");

    const keys = (await listKeys("appointments/")).filter((k) => k.endsWith(".json"));
    const items: Appointment[] = [];
    for (const key of keys) {
      const ap = await getJSON<Appointment>(key);
      if (ap) items.push(ap);
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    const filtered = items.filter((a) => {
      if (patientId && a.patientId !== patientId) return false;
      if (date && a.date !== date) return false;
      if (status && a.status !== status) return false;
      if (todayOnly && a.date !== todayStr) return false;
      return true;
    });

    filtered.sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      return a.timeSlot.localeCompare(b.timeSlot);
    });

    return NextResponse.json(filtered, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to list appointments" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const body = await req.json();
    const patientId = String(body?.patientId ?? "").trim();
    const date = String(body?.date ?? "").trim();
    const timeSlot = String(body?.timeSlot ?? "").trim();
    const type = String(body?.type ?? "").trim();
    const duration = body?.duration ? Number(body.duration) : 30;

    if (!patientId || !date || !timeSlot || !type) {
      return NextResponse.json(
        { error: "patientId, date, timeSlot, type are required" },
        { status: 400 },
      );
    }
    if (isPastDate(date)) {
      return NextResponse.json({ error: "date cannot be in the past" }, { status: 400 });
    }

    // conflict check
    const sameDay = await fetchAppointmentsForDate(date);
    const conflict = sameDay.find((a) => a.timeSlot === timeSlot && a.status === "SCHEDULED");
    if (conflict) {
      return NextResponse.json(
        { error: "This time slot is already booked" },
        { status: 409 },
      );
    }

    const patient = await getJSON<any>(`patients/${patientId}.json`);
    if (!patient) return NextResponse.json({ error: "Patient not found" }, { status: 404 });

    const appointmentId = await generateId("APT-", "counters/appointments.json");
    const createdAt = new Date().toISOString();

    const appt: Appointment = {
      appointmentId,
      patientId,
      patientName: patient.name,
      patientPhone: patient.phone,
      date,
      timeSlot,
      duration: Number.isFinite(duration) ? duration : 30,
      type,
      status: "SCHEDULED",
      chiefComplaint: body?.chiefComplaint ? String(body.chiefComplaint) : null,
      notes: body?.notes ? String(body.notes) : null,
      createdAt,
      updatedAt: createdAt,
    };

    await putJSON(`appointments/${appointmentId}.json`, appt);
    return NextResponse.json(appt, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to create appointment" },
      { status: 500 },
    );
  }
}

async function fetchAppointmentsForDate(date: string) {
  const keys = (await listKeys("appointments/")).filter((k) => k.endsWith(".json"));
  const items: Appointment[] = [];
  for (const key of keys) {
    const ap = await getJSON<Appointment>(key);
    if (ap && ap.date === date) items.push(ap);
  }
  return items;
}

