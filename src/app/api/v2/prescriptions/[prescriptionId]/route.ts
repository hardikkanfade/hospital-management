import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { deleteObject, getJSON } from "@/lib/s3-store";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ prescriptionId: string }> },
) {
  const auth = requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const url = new URL(req.url);
    const patientId = url.searchParams.get("patientId")?.trim();
    if (!patientId) {
      return NextResponse.json({ error: "patientId is required" }, { status: 400 });
    }

    const { prescriptionId } = await params;
    const rx = await getJSON<any>(`prescriptions/${patientId}/${prescriptionId}.json`);
    if (!rx) return NextResponse.json({ error: "Not found" }, { status: 404 });
    return NextResponse.json(rx, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to fetch prescription" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ prescriptionId: string }> },
) {
  const auth = requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const { prescriptionId } = await params;
    const body = await req.json();
    const patientId = String(body?.patientId ?? "").trim();
    if (!patientId) {
      return NextResponse.json({ error: "patientId is required" }, { status: 400 });
    }

    await deleteObject(`prescriptions/${patientId}/${prescriptionId}.json`);
    return NextResponse.json({ message: "Deleted" }, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to delete prescription" },
      { status: 500 },
    );
  }
}

