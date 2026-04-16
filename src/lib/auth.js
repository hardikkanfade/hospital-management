import { getServerSession } from "next-auth";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";

/**
 * Checks if the current user has one of the allowed roles.
 * Throws a 403 error if not authorized.
 */
export async function requireRole(...allowedRoles) {
  const session = await getServerSession(authOptions);

  if (!session) {
    throw new Error("Unauthorized");
  }

  if (!allowedRoles.includes(session.user.role)) {
    // If user is super_admin, they have access to everything (unless specific logic applies)
    if (session.user.role === 'super_admin') return session;
    
    throw new Error("Forbidden: Access Denied");
  }

  return session;
}

/**
 * Helper to get the current hospital ID from session
 */
export async function getSessionHospital() {
  const session = await getServerSession(authOptions);
  return session?.user?.hospital_id;
}
