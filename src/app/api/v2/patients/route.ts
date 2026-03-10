import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { generateId, getJSON, listKeys, putJSON } from "@/lib/s3-store";
import { CreatePatientInputSchema, type Patient } from "@/lib/schemas";

function nowIso() {
  return new Date().toISOString();
}

export async function GET(req: NextRequest) {
  const auth = requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const url = new URL(req.url);
    const search = url.searchParams.get("search")?.trim().toLowerCase() ?? "";

    const keys = await listKeys("patients/");
    const jsonKeys = keys.filter((k) => k.endsWith(".json"));

    const patients: Patient[] = [];
    for (const key of jsonKeys) {
      const p = await getJSON<Patient>(key);
      if (p) patients.push(p);
    }

    const filtered = search
      ? patients.filter((p) => {
          const hay = `${p.name} ${p.phone} ${p.patientId}`.toLowerCase();
          return hay.includes(search);
        })
      : patients;

    return NextResponse.json(filtered, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to list patients" },
      { status: 500 },
    );
  }
}

export async function POST(req: NextRequest) {
  const auth = requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const body = await req.json();
    const parsed = CreatePatientInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation error", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const patientId = await generateId("PAT-", "counters/patients.json");
    const createdAt = nowIso();
    const updatedAt = createdAt;

    const patient: Patient = {
      patientId,
      name: parsed.data.name,
      age: parsed.data.age,
      gender: parsed.data.gender,
      dateOfBirth:
        body?.dateOfBirth && typeof body.dateOfBirth === "string"
          ? body.dateOfBirth
          : new Date("2000-01-01").toISOString(),
      phone: parsed.data.phone,
      email: parsed.data.email ?? null,
      bloodGroup: parsed.data.bloodGroup,
      address: parsed.data.address,
      city: parsed.data.city,
      pincode: parsed.data.pincode,
      allergies: parsed.data.allergies ?? null,
      chronicConditions: parsed.data.chronicConditions ?? null,
      emergencyContact: parsed.data.emergencyContact ?? null,
      emergencyPhone: parsed.data.emergencyPhone ?? null,
      height: parsed.data.height ?? null,
      weight: parsed.data.weight ?? null,
      profilePhotoKey: null,
      documents: [],
      createdAt,
      updatedAt,
    };

    await putJSON(`patients/${patientId}.json`, patient);

    return NextResponse.json(patient, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to create patient" },
      { status: 500 },
    );
  }
}

