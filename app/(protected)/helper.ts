import { auth } from "@/lib/auth";
import { jwtDecode } from "jwt-decode";

interface DecodedToken {
  role: string;
  permissions?: string[]; 
}

const normalizePermission = (value: string) =>
  String(value).toLowerCase().replace(/\s+/g, "");

export async function checkRoute(page: string) {
  const session = await auth();
  let role = "";
  let permissions: string[] = [];

  if (session?.user && "token" in session.user) {
    const decoded = jwtDecode<DecodedToken>(
      (session.user as { token: string }).token
    );
    role = decoded.role;
    const rawPermissions = (session.user as any).permissions;
    if (Array.isArray(rawPermissions)) {
      permissions = rawPermissions;
    } else if (typeof rawPermissions === "string") {
      try {
        const parsed = JSON.parse(rawPermissions);
        permissions = Array.isArray(parsed) ? parsed : [];
      } catch {
        permissions = [];
      }
    }
  }

  const target = normalizePermission(page);
  if (
    role === "Super Admin" ||
    permissions.some((perm) => normalizePermission(perm) === target)
  ) {
    return true;
  }
  return false;
}
