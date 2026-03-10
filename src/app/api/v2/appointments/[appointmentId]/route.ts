import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { getJSON, putJSON } from "@/lib/s3-store";

type Appointment = any;

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ appointmentId: string }> },
) {
  const auth = requireAuth(req);
  if (auth instanceof NextResponse) return auth;

  try {
    const { appointmentId } = await params;
    const existing = await getJSON<Appointment>(`appointments/${appointmentId}.json`);
    if (!existing) return NextResponse.json({ error: "Not found" }, { status: 404 });

    const body = await req.json();
    const updated = {
      ...existing,
      ...(body?.status ? { status: String(body.status) } : {}),
      ...(body?.notes !== undefined ? { notes: body.notes ? String(body.notes) : null } : {}),
      ...(body?.chiefComplaint !== undefined
        ? { chiefComplaint: body.chiefComplaint ? String(body.chiefComplaint) : null }
        : {}),
      updatedAt: new Date().toISOString(),
    };

    await putJSON(`appointments/${appointmentId}.json`, updated);
    return NextResponse.json(updated, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to update appointment" },
      { status: 500 },
    );
  }
}

