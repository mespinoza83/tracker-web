import { useEffect, useState } from "react";
import AppLayout from "../../layouts/AppLayout";
import { getUsers, createUser, updateUser, deleteUser } from "../../api/users";
import { Eye, Pencil, ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import UserForm from "./components/UserForm";
import UserModal from "./components/UserModal";
import { showSuccess, showError } from "../../utils/alerts";
import { handleApiError } from "../../utils/apiError";
import { translateError } from "../../utils/errorTranslator";

interface RoleData {
  id: number;
  name: string;
}

interface Role {
  role: RoleData;
}

interface User {
  id: number;
  name: string;
  email: string;
  isActive: boolean;
  roles?: Role[];
}

interface CreateUserData {
  name: string;
  email: string;
  password: string;
  roleIds: number[];
}

interface UpdateUserData {
  name: string;
  email: string;
  password?: string;
  roleIds: number[];
  isActive: boolean;
}

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(1);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const permissions: string[] = JSON.parse(
    localStorage.getItem("permissions") || "[]",
  );

  const can = (perm: string) => permissions.includes(perm);

  const handleSaveUser = async (data: any, setErrors: any) => {
    try {
      setSaving(true);

      if (selectedUser) {
        const updateData: UpdateUserData = {
          name: data.name,
          email: data.email,
          roleIds: data.roleIds ?? [],
          isActive: data.isActive ?? false,
        };

        if (data.password && data.password.trim() !== "") {
          updateData.password = data.password;
        }

        await updateUser(selectedUser.id, updateData);
        showSuccess("Usuario actualizado correctamente");
      } else {
        const createData: CreateUserData = {
          name: data.name,
          email: data.email,
          password: data.password,
          roleIds: data.roleIds,
        };

        await createUser(createData);
        showSuccess("Usuario creado correctamente");
      }

      setShowForm(false);
      fetchUsers();
    } catch (error: any) {
      const response = error?.response?.data;

      if (
        response?.message === "Validation error" &&
        Array.isArray(response.errors)
      ) {
        const fieldErrors: Record<string, string> = {};

        response.errors.forEach((err: any) => {
          fieldErrors[err.field] = translateError(err.message);
        });

        setErrors(fieldErrors);
        return;
      }

      showError(handleApiError(error));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteUser(id);
      showSuccess("Usuario desactivado correctamente");
      fetchUsers();
    } catch (error: any) {
      showError(handleApiError(error));
    }
  };

  const fetchUsers = async () => {
    setLoading(true);

    try {
      const res = await getUsers(page, 10);
      setUsers(res.data.data || []);
      setTotalPages(res.data.meta?.totalPages || 1);
    } catch (error: any) {
      showError(handleApiError(error));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [page]);

  const filteredUsers = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <AppLayout>
      <div className="bg-[#0b1120] p-6 rounded-xl border border-slate-800">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-cyan-400">
            Administración de Usuarios
          </h1>

          <button
            onClick={() => {
              setSelectedUser(null);
              setShowForm(true);
            }}
            className="bg-cyan-500 px-4 py-2 rounded-lg hover:bg-cyan-600"
          >
            + Nuevo Usuario
          </button>
        </div>

        <input
          type="text"
          placeholder="Buscar usuario..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full mb-4 p-3 rounded-lg bg-[#020617] border border-slate-700"
        />

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-700 text-slate-400">
                <th className="p-3">Nombre</th>
                <th className="p-3">Email</th>
                <th className="p-3">Rol</th>
                <th className="p-3">Estado</th>
                <th className="p-3">Acciones</th>
              </tr>
            </thead>

            <tbody>
              {loading && (
                <tr>
                  <td colSpan={5} className="p-6 text-center">
                    Cargando usuarios...
                  </td>
                </tr>
              )}

              {!loading && filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-6 text-center">
                    No hay usuarios
                  </td>
                </tr>
              )}

              {!loading &&
                filteredUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="border-b border-slate-800 hover:bg-slate-800/40 transition"
                  >
                    <td className="p-3">{user.name}</td>
                    <td className="p-3">{user.email}</td>

                    <td className="p-3">
                      <span className="px-3 py-1 text-xs rounded-full bg-cyan-500/10 text-cyan-400">
                        {user.roles?.[0]?.role?.name || "USER"}
                      </span>
                    </td>

                    <td className="p-3">
                      <span
                        className={`px-3 py-1 text-xs rounded-full ${
                          user.isActive
                            ? "bg-green-500/10 text-green-400"
                            : "bg-red-500/10 text-red-400"
                        }`}
                      >
                        {user.isActive ? "Activo" : "Inactivo"}
                      </span>
                    </td>

                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        {can("users.read") && (
                          <button className="text-slate-400 hover:text-white">
                            <Eye size={18} />
                          </button>
                        )}

                        {can("users.update") && (
                          <button
                            onClick={() => {
                              setSelectedUser(user);
                              setShowForm(true);
                            }}
                            className="flex items-center gap-1 px-3 py-1 text-xs rounded-full bg-slate-700 hover:bg-slate-600"
                          >
                            <Pencil size={14} />
                          </button>
                        )}

                        {can("users.delete") && (
                          <button
                            onClick={() => handleDelete(user.id)}
                            disabled={!user.isActive}
                            className={`p-2 rounded-full ${
                              user.isActive
                                ? "bg-red-500/10 text-red-400 hover:bg-red-500/20"
                                : "bg-slate-700 text-slate-500 cursor-not-allowed"
                            }`}
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>

        <div className="flex justify-center gap-2 mt-6">
          <button
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
            className="p-2 border rounded disabled:opacity-40"
          >
            <ChevronLeft size={16} />
          </button>

          {[...Array(totalPages)].map((_, i) => {
            const num = i + 1;

            return (
              <button
                key={num}
                onClick={() => setPage(num)}
                className={`px-3 py-1 rounded ${
                  page === num ? "bg-cyan-500 text-white" : "border"
                }`}
              >
                {num}
              </button>
            );
          })}

          <button
            disabled={page === totalPages}
            onClick={() => setPage(page + 1)}
            className="p-2 border rounded disabled:opacity-40"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      {showForm && (
        <UserModal onClose={() => setShowForm(false)}>
          <UserForm
            initialData={selectedUser}
            onCancel={() => setShowForm(false)}
            onSubmit={handleSaveUser}
            loading={saving}
          />
        </UserModal>
      )}
    </AppLayout>
  );
}
