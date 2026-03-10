import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { deleteObject, getJSON, getSignedUrl, putJSON, uploadFile } from "@/lib/s3-store";
import type { Patient } from "@/lib/schemas";

const MAX_MB = 5;
const ALLOWED = new Set(["image/jpeg", "image/png"]);

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ patientId: string }> },
) {
  const auth = requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const { patientId } = await params;
    const formData = await req.formData();
    const photo = formData.get("photo");

    if (!(photo instanceof File)) {
      return NextResponse.json({ error: "Missing photo" }, { status: 400 });
    }
    if (!ALLOWED.has(photo.type)) {
      return NextResponse.json(
        { error: "Only JPG/PNG allowed" },
        { status: 400 },
      );
    }
    const sizeMb = photo.size / (1024 * 1024);
    if (sizeMb > MAX_MB) {
      return NextResponse.json(
        { error: `Photo too large (max ${MAX_MB}MB)` },
        { status: 400 },
      );
    }

    const patientKey = `patients/${patientId}.json`;
    const patient = await getJSON<Patient>(patientKey);
    if (!patient) {
      return NextResponse.json({ error: "Patient not found" }, { status: 404 });
    }

    if (patient.profilePhotoKey) {
      await deleteObject(patient.profilePhotoKey);
    }

    const ext = photo.type === "image/png" ? "png" : "jpg";
    const key = `uploads/patients/${patientId}/profile/photo.${ext}`;
    const buffer = Buffer.from(await photo.arrayBuffer());
    await uploadFile(key, buffer, photo.type);

    patient.profilePhotoKey = key;
    patient.updatedAt = new Date().toISOString();
    await putJSON(patientKey, patient);

    const signedUrl = await getSignedUrl(key);
    return NextResponse.json({ signedUrl }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message ?? "Upload failed" },
      { status: 500 },
    );
  }
}

