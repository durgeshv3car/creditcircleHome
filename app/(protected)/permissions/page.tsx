import PermissionPage from "./components/PermissionPage";
import { auth } from "@/lib/auth";
import { jwtDecode } from "jwt-decode";

interface DecodedToken {
  role: string;
  permissions?: string[]; // Make permissions optional in the interface
}

async function page() {
  const session = await auth();
  let role = "";
  let permissions: string[] = []; // ✅ correct TypeScript syntax
  let token = "";

  if (session?.user && "token" in session.user) {
    token = (session.user as { token: string }).token || "";
    const decoded = jwtDecode<DecodedToken>(token);
    role = decoded.role;

    // Type assertion to access permissions safely
    permissions = (session.user as any).permissions || [];
  }

  return <PermissionPage role={role} permissions={permissions} token={token} />;
}

export default page;