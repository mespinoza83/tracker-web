import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
  requiredPermission: string;
}

export default function PermissionRoute({
  children,
  requiredPermission,
}: Props) {
  const token = localStorage.getItem("token");
  const permissions: string[] = JSON.parse(
    localStorage.getItem("permissions") || "[]",
  );

  // ✅ NO AUTENTICADO
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // ✅ SIN PERMISO
  if (!permissions.includes(requiredPermission)) {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}
