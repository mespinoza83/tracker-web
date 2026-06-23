import { useEffect, useState } from "react";
import AppLayout from "../../layouts/AppLayout";
import { getRoles, deleteRole, createRole, updateRole } from "../../api/roles";
import type { Role } from "../../api/roles";
import { Pencil, Trash2 } from "lucide-react";
import { showSuccess, showError } from "../../utils/alerts";
import RoleForm from "./components/RoleForm";
import RoleModal from "./components/RoleModal";
import { handleApiError } from "../../utils/apiError";

export default function Roles() {
  const [search, setSearch] = useState("");
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [selectedRole, setSelectedRole] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  const filteredRoles = roles.filter((role) =>
    role.name.toLowerCase().includes(search.toLowerCase()),
  );

  const fetchRoles = async () => {
    setLoading(true);

    try {
      const res = await getRoles();
      setRoles(res.data || []);
    } catch (error: any) {
      showError(handleApiError(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoles();
  }, []);

  const handleSaveRole = async (data: any) => {
    try {
      setSaving(true);

      if (selectedRole) {
        await updateRole(selectedRole.id, data);
        showSuccess("Rol actualizado correctamente");
      } else {
        await createRole(data);
        showSuccess("Rol creado correctamente");
      }

      setShowForm(false);
      fetchRoles();
    } catch (error: any) {
      showError(handleApiError(error));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteRole(id);
      showSuccess("Rol eliminado correctamente");
      fetchRoles();
    } catch (error: any) {
      showError(handleApiError(error));
    }
  };

  return (
    <AppLayout>
      <div className="bg-[#0b1120] p-6 rounded-xl border border-slate-800">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-cyan-400">
            Administración de Roles
          </h1>

          <button
            onClick={() => {
              setSelectedRole(null);
              setShowForm(true);
            }}
            className="bg-cyan-500 px-4 py-2 rounded-lg hover:bg-cyan-600"
          >
            + Nuevo Rol
          </button>
        </div>

        {/* BUSCADOR */}
        <input
          type="text"
          placeholder="Buscar rol..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full mb-4 p-3 rounded-lg bg-[#020617] border border-slate-700"
        />

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-700 text-slate-400">
                <th className="p-3">Nombre</th>
                <th className="p-3">Usuarios Asignados</th>
                <th className="p-3">Permisos</th>
                <th className="p-3">Acciones</th>
              </tr>
            </thead>

            <tbody>
              {loading && (
                <tr>
                  <td colSpan={4} className="p-6 text-center">
                    Cargando roles...
                  </td>
                </tr>
              )}

              {!loading && filteredRoles.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-6 text-center">
                    No se encontraron roles
                  </td>
                </tr>
              )}

              {!loading &&
                filteredRoles.map((role) => (
                  <tr
                    key={role.id}
                    className="border-b border-slate-800 hover:bg-slate-800/40 transition"
                  >
                    <td className="p-3 font-semibold">{role.name}</td>

                    <td className="p-3">
                      <span className="px-2 py-1 text-xs bg-slate-700 rounded">
                        {role.usersCount ?? 0}
                      </span>
                    </td>

                    <td className="p-3">
                      <span className="px-2 py-1 text-xs bg-cyan-500/10 text-cyan-400 rounded">
                        {role.permissions?.length || 0} permisos asignados
                      </span>
                    </td>

                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() => {
                            setSelectedRole({
                              id: role.id,
                              name: role.name,
                              permissionIds:
                                role.permissions?.map((p) => p.id) || [],
                            });
                            setShowForm(true);
                          }}
                          className="text-slate-400 hover:text-white transition"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          onClick={() => handleDelete(role.id)}
                          disabled={(role.usersCount ?? 0) > 0}
                          className={
                            (role.usersCount ?? 0) > 0
                              ? "text-slate-600 cursor-not-allowed"
                              : "text-red-400 hover:text-red-300"
                          }
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <RoleModal onClose={() => setShowForm(false)}>
          <RoleForm
            initialData={selectedRole}
            onCancel={() => setShowForm(false)}
            onSubmit={handleSaveRole}
            loading={saving}
          />
        </RoleModal>
      )}
    </AppLayout>
  );
}
