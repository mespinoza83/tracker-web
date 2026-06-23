import { useLocation, useNavigate } from "react-router-dom";
import * as Icons from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useState } from "react";

interface SidebarModule {
  id: number | string;
  name: string;
  route: string;
  icon?: string;
  permission?: string;
}

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const modules: SidebarModule[] = JSON.parse(
    localStorage.getItem("modules") || "[]",
  );

  const permissions: string[] = JSON.parse(
    localStorage.getItem("permissions") || "[]",
  );

  const can = (perm: string) => permissions.some((p) => p.startsWith(perm));
  const getIcon = (icon?: string) =>
    icon ? (Icons[icon as keyof typeof Icons] as LucideIcon | undefined) : undefined;

  // EXTRA: SUBMÓDULOS DE CATALOGS
  const catalogChildren = [
    {
      id: "catalog-product-types",
      name: "Product Types",
      route: "/catalogs/product-types",
      icon: "Package",
      permission: "catalogs.product-types",
    },
    {
      id: "catalog-product-statuses",
      name: "Product Statuses",
      route: "/catalogs/product-statuses",
      icon: "ListChecks",
      permission: "catalogs.product-statuses",
    },
    {
      id: "catalog-shipping-methods",
      name: "Shipping Methods",
      route: "/catalogs/shipping-methods",
      icon: "Plane",
      permission: "catalogs.shipping-methods",
    },
  ];

  // ESTADO COLAPSABLE
  const [openCatalogs, setOpenCatalogs] = useState(false);

  return (
    <div className="w-64 bg-[#020617] border-r border-slate-800 p-5">
      <h1 className="text-cyan-400 font-bold mb-6 text-lg">TRACKER WEB</h1>

      <ul className="space-y-2">
        {modules
          .filter((mod) => {
            if (!mod.permission) return true;
            return can(mod.permission);
          })
          .map((mod) => {
            // CATALOGS
            if (mod.route === "/catalogs") {
              const Icon = getIcon(mod.icon);

              return (
                <li key={mod.id}>
                  {/* HEADER CATALOGS */}
                  <div
                    onClick={() => setOpenCatalogs(!openCatalogs)}
                    className="flex items-center justify-between gap-3 p-2 rounded-lg cursor-pointer hover:bg-cyan-500/10 text-slate-300"
                  >
                    <div className="flex items-center gap-3">
                      {Icon && <Icon size={18} />}
                      <span>{mod.name}</span>
                    </div>

                    <span>{openCatalogs ? "−" : "+"}</span>
                  </div>

                  {/* SUBMENU */}
                  {openCatalogs && (
                    <ul className="pl-6 mt-1 space-y-1">
                      {catalogChildren
                        .filter((child) => can(child.permission))
                        .map((child) => {
                          const ChildIcon = getIcon(child.icon);

                          return (
                            <li
                              key={child.id}
                              onClick={() => navigate(child.route)}
                              className={`flex items-center gap-2 p-2 rounded cursor-pointer ${
                                location.pathname === child.route
                                  ? "bg-cyan-500/20 text-cyan-400 border-l-4 border-cyan-400"
                                  : "hover:bg-cyan-500/10 text-slate-300"
                              }`}
                            >
                              {ChildIcon && <ChildIcon size={16} />}
                              <span className="text-sm">{child.name}</span>
                            </li>
                          );
                        })}
                    </ul>
                  )}
                </li>
              );
            }

            // RESTO DE MODULOS (NORMAL)
            const Icon = getIcon(mod.icon);

            return (
              <li
                key={mod.id}
                onClick={() => navigate(mod.route)}
                className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-all duration-200 ${
                  location.pathname === mod.route
                    ? "bg-cyan-500/20 text-cyan-400 border-l-4 border-cyan-400"
                    : "hover:bg-cyan-500/10 text-slate-300"
                }`}
              >
                {Icon && <Icon size={18} />}
                <span>{mod.name}</span>
              </li>
            );
          })}
      </ul>
    </div>
  );
}
