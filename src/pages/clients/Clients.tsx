import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import AppLayout from "../../layouts/AppLayout";
import {
  createClient,
  deleteClient,
  getClients,
  updateClient,
  type Client,
  type ClientMeta,
} from "../../api/clients";
import { getUsers } from "../../api/users";
import { handleApiError } from "../../utils/apiError";
import { showError, showSuccess } from "../../utils/alerts";
import ClientFilters from "./components/ClientFilters";
import ClientFormModal from "./components/ClientFormModal";
import ClientTable from "./components/ClientTable";
import {
  buildClientPayload,
  getClientFormFromClient,
  validateClientForm,
} from "./client.helpers";
import {
  emptyClientForm,
  type ClientFormState,
  type UserOption,
} from "./client.types";

const emptyMeta: ClientMeta = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1,
};

export default function Clients() {
  const permissions: string[] = JSON.parse(
    localStorage.getItem("permissions") || "[]",
  );

  const canCreate = permissions.includes("clients.create");
  const canUpdate = permissions.includes("clients.update");
  const canDelete = permissions.includes("clients.delete");

  const [clients, setClients] = useState<Client[]>([]);
  const [users, setUsers] = useState<UserOption[]>([]);
  const [meta, setMeta] = useState<ClientMeta>(emptyMeta);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("active");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [form, setForm] = useState<ClientFormState>(emptyClientForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const query = useMemo(() => {
    const nextQuery: {
      page: number;
      limit: number;
      search?: string;
      isActive?: boolean;
    } = {
      page: meta.page,
      limit: meta.limit,
    };

    if (search.trim()) nextQuery.search = search.trim();
    if (statusFilter !== "all") nextQuery.isActive = statusFilter === "active";

    return nextQuery;
  }, [meta.limit, meta.page, search, statusFilter]);

  const fetchClients = useCallback(async () => {
    setLoading(true);

    try {
      const res = await getClients(query);
      setClients(res.data.data || []);
      setMeta(res.data.meta || emptyMeta);
    } catch (error) {
      showError(handleApiError(error));
    } finally {
      setLoading(false);
    }
  }, [query]);

  const fetchUsers = useCallback(async () => {
    try {
      const res = await getUsers(1, 100);
      setUsers(res.data.data || []);
    } catch (error) {
      showError(handleApiError(error));
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchClients();
  }, [fetchClients]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchUsers();
  }, [fetchUsers]);

  const resetPage = () => {
    setMeta((prev) => ({ ...prev, page: 1 }));
  };

  const openCreateForm = () => {
    setSelectedClient(null);
    setForm(emptyClientForm);
    setErrors({});
    setShowForm(true);
  };

  const openEditForm = (client: Client) => {
    setSelectedClient(client);
    setForm(getClientFormFromClient(client));
    setErrors({});
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setSelectedClient(null);
    setErrors({});
  };

  const handleFormChange = (
    name: keyof ClientFormState,
    value: string | boolean,
  ) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSave = async () => {
    const validationErrors = validateClientForm(form);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSaving(true);

    try {
      if (selectedClient) {
        await updateClient(
          selectedClient.id,
          buildClientPayload(form, Boolean(selectedClient)),
        );
        showSuccess("Cliente actualizado correctamente");
      } else {
        await createClient(buildClientPayload(form, false));
        showSuccess("Cliente creado correctamente");
      }

      closeForm();
      await fetchClients();
    } catch (error) {
      showError(handleApiError(error));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (client: Client) => {
    try {
      await deleteClient(client.id);
      showSuccess("Cliente desactivado correctamente");
      await fetchClients();
    } catch (error) {
      showError(handleApiError(error));
    }
  };

  const handleActivate = async (client: Client) => {
    try {
      await updateClient(client.id, { type: client.type, isActive: true });
      showSuccess("Cliente activado correctamente");
      await fetchClients();
    } catch (error) {
      showError(handleApiError(error));
    }
  };

  return (
    <AppLayout>
      <div className="bg-[#0b1120] p-6 rounded-xl border border-slate-800">
        <div className="flex flex-col gap-4 mb-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-cyan-400">
              Administración de Clientes
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              {meta.total} clientes encontrados
            </p>
          </div>

          {canCreate && (
            <button
              onClick={openCreateForm}
              className="inline-flex items-center justify-center gap-2 bg-cyan-500 px-4 py-2 rounded-lg hover:bg-cyan-600"
            >
              <Plus size={18} />
              Nuevo Cliente
            </button>
          )}
        </div>

        <ClientFilters
          search={search}
          statusFilter={statusFilter}
          onSearchChange={(value) => {
            setSearch(value);
            resetPage();
          }}
          onStatusFilterChange={(value) => {
            setStatusFilter(value);
            resetPage();
          }}
        />

        <ClientTable
          clients={clients}
          meta={meta}
          loading={loading}
          canUpdate={canUpdate}
          canDelete={canDelete}
          onEdit={openEditForm}
          onDelete={handleDelete}
          onActivate={handleActivate}
          onPageChange={(page) => setMeta((prev) => ({ ...prev, page }))}
        />
      </div>

      {showForm && (
        <ClientFormModal
          selectedClient={selectedClient}
          form={form}
          users={users}
          errors={errors}
          saving={saving}
          onChange={handleFormChange}
          onClose={closeForm}
          onSubmit={handleSave}
        />
      )}
    </AppLayout>
  );
}
