import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { deleteObject, getJSON, putJSON } from "@/lib/s3-store";
import type { Patient } from "@/lib/schemas";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ patientId: string }> },
) {
  const auth = requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const { patientId } = await params;
    const body = await req.json();
    const s3Key = body?.s3Key;
    if (!s3Key || typeof s3Key !== "string") {
      return NextResponse.json({ error: "s3Key is required" }, { status: 400 });
    }

    const patientKey = `patients/${patientId}.json`;
    const patient = await getJSON<Patient>(patientKey);
    if (!patient) {
      return NextResponse.json({ error: "Patient not found" }, { status: 404 });
    }

    await deleteObject(s3Key);

    patient.documents = (patient.documents ?? []).filter((d) => d.s3Key !== s3Key);
    patient.updatedAt = new Date().toISOString();
    await putJSON(patientKey, patient);

    return NextResponse.json(patient.documents, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message ?? "Delete failed" },
      { status: 500 },
    );
  }
}

