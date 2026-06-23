import { useEffect, useState } from "react";
import api from "../../../api/axios";

interface Permission {
  id: number;
  code: string;
  description: string;
  modules: {
    id: number;
    name: string;
  }[];
}

interface RoleFormData {
  name: string;
  permissionIds: number[];
}

interface RoleFormProps {
  initialData?: any;
  onSubmit: (data: RoleFormData) => void;
  onCancel: () => void;
  loading?: boolean;
}

export default function RoleForm({
  initialData,
  onSubmit,
  onCancel,
  loading = false,
}: RoleFormProps) {
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [form, setForm] = useState<RoleFormData>({
    name: "",
    permissionIds: [],
  });

  // GET MATRIX
  useEffect(() => {
    const fetchMatrix = async () => {
      try {
        const res = await api.get("/roles/matrix");

        console.log("MATRIX:", res.data);

        setPermissions(res.data.permissions || []);
      } catch (error) {
        console.error("Error cargando permisos", error);
      }
    };

    fetchMatrix();
  }, []);

  // EDIT MODE
  useEffect(() => {
    if (initialData) {
      setForm({
        name: initialData.name,
        permissionIds: initialData.permissionIds || [],
      });
    }
  }, [initialData]);

  // CHANGE NAME
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({
      ...form,
      name: e.target.value,
    });
  };

  // TOGGLE PERMISSION
  const togglePermission = (id: number) => {
    setForm((prev) => ({
      ...prev,
      permissionIds: prev.permissionIds.includes(id)
        ? prev.permissionIds.filter((p) => p !== id)
        : [...prev.permissionIds, id],
    }));
  };

  // GROUP BY MODULE
  const grouped = permissions.reduce((acc: any, perm) => {
    const module = perm.modules?.[0]?.name || "OTROS";

    if (!acc[module]) acc[module] = [];
    acc[module].push(perm);

    return acc;
  }, {});

  const isValid = form.name.trim() !== "" && form.permissionIds.length > 0;

  return (
    <div>
      <h2 className="text-xl mb-4">
        {initialData ? "Editar Rol" : "Nuevo Rol"}
      </h2>

      <input
        value={form.name}
        onChange={handleChange}
        placeholder="Nombre del rol"
        className="w-full mb-4 p-2 bg-[#020617] border border-slate-700 rounded"
      />

      {/* PERMISSIONS */}
      <div className="max-h-[350px] overflow-y-auto border border-slate-700 rounded p-3">
        {permissions.length === 0 && (
          <div className="text-sm text-slate-400">Cargando permisos...</div>
        )}

        {Object.keys(grouped)
          .sort()
          .map((module) => {
            const modulePermissions = grouped[module];

            const allSelected = modulePermissions.every((p: Permission) =>
              form.permissionIds.includes(p.id),
            );

            const someSelected = modulePermissions.some((p: Permission) =>
              form.permissionIds.includes(p.id),
            );

            const toggleModule = () => {
              if (allSelected) {
                setForm((prev) => ({
                  ...prev,
                  permissionIds: prev.permissionIds.filter(
                    (id) =>
                      !modulePermissions.some((p: Permission) => p.id === id),
                  ),
                }));
              } else {
                setForm((prev) => ({
                  ...prev,
                  permissionIds: [
                    ...new Set([
                      ...prev.permissionIds,
                      ...modulePermissions.map((p: Permission) => p.id),
                    ]),
                  ],
                }));
              }
            };

            return (
              <div
                key={module}
                className="mb-5 border border-slate-800 rounded p-3"
              >
                <div className="flex items-center gap-2 mb-2">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    ref={(el) => {
                      if (el) el.indeterminate = !allSelected && someSelected;
                    }}
                    onChange={toggleModule}
                  />

                  <h3 className="text-sm font-bold text-cyan-400">{module}</h3>
                </div>

                <div className="grid grid-cols-2 gap-2 ml-5">
                  {modulePermissions.map((perm: Permission) => (
                    <label
                      key={perm.id}
                      className="flex items-center gap-2 text-sm hover:text-white"
                    >
                      <input
                        type="checkbox"
                        checked={form.permissionIds.includes(perm.id)}
                        onChange={() => togglePermission(perm.id)}
                      />
                      {perm.description}
                    </label>
                  ))}
                </div>
              </div>
            );
          })}
      </div>

      <div className="flex justify-end gap-2 mt-4">
        <button onClick={onCancel} className="px-3 py-1 bg-slate-600 rounded">
          Cancelar
        </button>

        <button
          onClick={() => onSubmit(form)}
          disabled={loading || !isValid}
          className="bg-cyan-500 px-3 py-1 rounded disabled:opacity-50"
        >
          {loading ? "Guardando..." : "Guardar"}
        </button>
      </div>
    </div>
  );
}
