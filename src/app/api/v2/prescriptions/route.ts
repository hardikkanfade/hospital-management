import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { generateId, getJSON, listKeys, putJSON } from "@/lib/s3-store";

type Medicine = {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  route: string;
  instructions: string;
};

type Prescription = {
  prescriptionId: string;
  patientId: string;
  patientName: string;
  doctorName: string;
  diagnosis: string;
  medicines: Medicine[];
  instructions: string | null;
  followUpDate: string | null;
  createdAt: string;
};

export async function GET(req: NextRequest) {
  const auth = requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const url = new URL(req.url);
    const patientId = url.searchParams.get("patientId")?.trim() || null;

    const prefix = patientId ? `prescriptions/${patientId}/` : "prescriptions/";
    const keys = await listKeys(prefix);
    const jsonKeys = keys.filter((k) => k.endsWith(".json"));

    const items: Prescription[] = [];
    for (const key of jsonKeys) {
      const rx = await getJSON<Prescription>(key);
      if (rx) items.push(rx);
    }

    items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return NextResponse.json(items, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to list prescriptions" },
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
    const diagnosis = String(body?.diagnosis ?? "").trim();
    const medicines = Array.isArray(body?.medicines) ? body.medicines : [];

    if (!patientId || !diagnosis) {
      return NextResponse.json(
        { error: "patientId and diagnosis are required" },
        { status: 400 },
      );
    }
    if (!medicines.length) {
      return NextResponse.json(
        { error: "At least one medicine is required" },
        { status: 400 },
      );
    }

    const patient = await getJSON<any>(`patients/${patientId}.json`);
    if (!patient) {
      return NextResponse.json({ error: "Patient not found" }, { status: 404 });
    }

    const prescriptionId = await generateId("RX-", "counters/prescriptions.json");
    const createdAt = new Date().toISOString();

    const prescription: Prescription = {
      prescriptionId,
      patientId,
      patientName: patient.name,
      doctorName: auth.doctorName,
      diagnosis,
      medicines: medicines.map((m: any) => ({
        name: String(m?.name ?? "").trim(),
        dosage: String(m?.dosage ?? "").trim(),
        frequency: String(m?.frequency ?? "").trim(),
        duration: String(m?.duration ?? "").trim(),
        route: String(m?.route ?? "").trim(),
        instructions: String(m?.instructions ?? "").trim(),
      })),
      instructions: body?.instructions ? String(body.instructions) : null,
      followUpDate: body?.followUpDate ? String(body.followUpDate) : null,
      createdAt,
    };

    const key = `prescriptions/${patientId}/${prescriptionId}.json`;
    await putJSON(key, prescription);
    return NextResponse.json(prescription, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to create prescription" },
      { status: 500 },
    );
  }
}

