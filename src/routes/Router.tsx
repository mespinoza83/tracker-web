import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "../pages/Login";
import Dashboard from "../pages/Dashboard";
import Users from "../pages/users/Users";
import Roles from "../pages/roles/Roles";
import ProductTypes from "../pages/catalogs/ProductTypes";
import ProductStatuses from "../pages/catalogs/ProductStatuses";
import Clients from "../pages/clients/Clients";
import ShippingMethods from "../pages/shipping-methods/ShippingMethods";
import Settings from "../pages/settings/Settings";
import Packages from "../pages/packages/Packages";
import Tracking from "../pages/tracking/Tracking";
import ProtectedRoute from "./ProtectedRoute";
import PermissionRoute from "./PermissionRoute";

const isAuthenticated = () => {
  return !!localStorage.getItem("token");
};

export default function Router() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ROOT → redirección inteligente */}
        <Route
          path="/"
          element={
            isAuthenticated() ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* LOGIN */}
        <Route
          path="/login"
          element={
            isAuthenticated() ? <Navigate to="/dashboard" replace /> : <Login />
          }
        />

        {/* DASHBOARD (solo autenticado) */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* USERS (auth + permiso) */}
        <Route
          path="/users"
          element={
            <ProtectedRoute>
              <PermissionRoute requiredPermission="users.read">
                <Users />
              </PermissionRoute>
            </ProtectedRoute>
          }
        />

        {/* ROLES (auth + permiso) */}
        <Route
          path="/roles"
          element={
            <ProtectedRoute>
              <PermissionRoute requiredPermission="roles.read">
                <Roles />
              </PermissionRoute>
            </ProtectedRoute>
          }
        />

        {/* CLIENTS (auth + permiso) */}
        <Route
          path="/clients"
          element={
            <ProtectedRoute>
              <PermissionRoute requiredPermission="clients.read">
                <Clients />
              </PermissionRoute>
            </ProtectedRoute>
          }
        />

        {/* PACKAGES (auth + permiso) */}
        <Route
          path="/packages"
          element={
            <ProtectedRoute>
              <PermissionRoute requiredPermission="packages.read">
                <Packages />
              </PermissionRoute>
            </ProtectedRoute>
          }
        />

        {/* TRACKING (auth + permiso) */}
        <Route
          path="/tracking"
          element={
            <ProtectedRoute>
              <PermissionRoute requiredPermission="tracking.read">
                <Tracking />
              </PermissionRoute>
            </ProtectedRoute>
          }
        />

        {/* SETTINGS (auth + permiso) */}
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <PermissionRoute requiredPermission="settings.read">
                <Settings />
              </PermissionRoute>
            </ProtectedRoute>
          }
        />

        {/* PRODUCT TYPES (auth + permiso) */}
        <Route
          path="/catalogs/product-types"
          element={
            <ProtectedRoute>
              <PermissionRoute requiredPermission="catalogs.product-types.read">
                <ProductTypes />
              </PermissionRoute>
            </ProtectedRoute>
          }
        />

        {/* PRODUCT STATUSES (auth + permiso) */}
        <Route
          path="/catalogs/product-statuses"
          element={
            <ProtectedRoute>
              <PermissionRoute requiredPermission="catalogs.product-statuses.read">
                <ProductStatuses />
              </PermissionRoute>
            </ProtectedRoute>
          }
        />

        {/* SHIPPING METHODS (auth + permiso) */}
        <Route
          path="/catalogs/shipping-methods"
          element={
            <ProtectedRoute>
              <PermissionRoute requiredPermission="catalogs.shipping-methods.read">
                <ShippingMethods />
              </PermissionRoute>
            </ProtectedRoute>
          }
        />

        {/* FALLBACK */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
