import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { deleteObject, getJSON, getSignedUrl, listKeys, putJSON } from "@/lib/s3-store";
import { UpdatePatientInputSchema, type Patient } from "@/lib/schemas";

function nowIso() {
  return new Date().toISOString();
}

function patientKey(patientId: string) {
  return `patients/${patientId}.json`;
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ patientId: string }> },
) {
  const auth = requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const { patientId } = await params;
    const patient = await getJSON<Patient>(patientKey(patientId));
    if (!patient) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const photoUrl = patient.profilePhotoKey
      ? await getSignedUrl(patient.profilePhotoKey)
      : null;

    const documentsWithUrls = await Promise.all(
      (patient.documents ?? []).map(async (d) => ({
        ...d,
        url: await getSignedUrl(d.s3Key),
      })),
    );

    return NextResponse.json(
      { ...patient, photoUrl, documents: documentsWithUrls },
      { status: 200 },
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to fetch patient" },
      { status: 500 },
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ patientId: string }> },
) {
  const auth = requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const { patientId } = await params;
    const existing = await getJSON<Patient>(patientKey(patientId));
    if (!existing) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const body = await req.json();
    const parsed = UpdatePatientInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation error", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const updated: Patient = {
      ...existing,
      ...parsed.data,
      updatedAt: nowIso(),
    };

    await putJSON(patientKey(patientId), updated);
    return NextResponse.json(updated, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to update patient" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ patientId: string }> },
) {
  const auth = requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const { patientId } = await params;

    // delete patient json
    await deleteObject(patientKey(patientId));

    // delete uploads under prefix
    const prefix = `uploads/patients/${patientId}/`;
    const uploadKeys = await listKeys(prefix);
    await Promise.all(uploadKeys.map((k) => deleteObject(k)));

    return NextResponse.json({ message: "Patient deleted" }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to delete patient" },
      { status: 500 },
    );
  }
}

