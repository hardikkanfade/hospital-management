import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getJSON, getSignedUrl, putJSON, uploadFile } from "@/lib/s3-store";
import type { Patient } from "@/lib/schemas";

const MAX_MB = 10;
const ALLOWED = new Set(["application/pdf", "image/jpeg", "image/png"]);

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ patientId: string }> },
) {
  const auth = requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const { patientId } = await params;
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Missing file" }, { status: 400 });
    }

    if (!ALLOWED.has(file.type)) {
      return NextResponse.json(
        { error: "Only PDF, JPG, PNG are allowed" },
        { status: 400 },
      );
    }

    const sizeMb = file.size / (1024 * 1024);
    if (sizeMb > MAX_MB) {
      return NextResponse.json(
        { error: `File too large (max ${MAX_MB}MB)` },
        { status: 400 },
      );
    }

    const key = `uploads/patients/${patientId}/documents/${Date.now()}-${file.name}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    await uploadFile(key, buffer, file.type);

    const patientKey = `patients/${patientId}.json`;
    const patient = await getJSON<Patient>(patientKey);
    if (!patient) {
      return NextResponse.json({ error: "Patient not found" }, { status: 404 });
    }

    const type = file.type === "application/pdf" ? "pdf" : "image";
    patient.documents = patient.documents ?? [];
    patient.documents.push({
      name: file.name,
      s3Key: key,
      type,
      uploadedAt: new Date().toISOString(),
    });
    patient.updatedAt = new Date().toISOString();
    await putJSON(patientKey, patient);

    const signedUrl = await getSignedUrl(key);
    return NextResponse.json(
      { s3Key: key, signedUrl, documents: patient.documents },
      { status: 200 },
    );
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message ?? "Upload failed" },
      { status: 500 },
    );
  }
}

