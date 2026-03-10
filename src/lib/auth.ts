import { NextRequest, NextResponse } from "next/server";

export type AuthContext = {
  doctorId: string;
  doctorName: string;
};

/**
 * This project currently has no authentication/session implementation.
 * We keep a single place to enforce auth once it exists, without changing
 * route handlers everywhere.
 */
export function requireAuth(_req: NextRequest): AuthContext | NextResponse {
  // Placeholder: treat as authenticated doctor DOC-001.
  return { doctorId: "DOC-001", doctorName: "Dr. Kanfade" };
}

