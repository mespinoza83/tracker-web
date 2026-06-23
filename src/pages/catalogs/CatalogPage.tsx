import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus } from "lucide-react";
import AppLayout from "../../layouts/AppLayout";
import {
  createCatalogItem,
  deleteCatalogItem,
  getCatalogItems,
  updateCatalogItem,
  type CatalogItem,
  type CatalogKind,
  type CatalogMeta,
} from "../../api/catalogs";
import { handleApiError } from "../../utils/apiError";
import { showError, showSuccess } from "../../utils/alerts";
import CatalogFilters from "./components/CatalogFilters";
import CatalogFormModal from "./components/CatalogFormModal";
import CatalogTable from "./components/CatalogTable";
import { emptyCatalogForm, type CatalogFormState } from "./catalog.types";

interface CatalogPageProps {
  kind: CatalogKind;
  title: string;
  itemLabel: string;
  permissionPrefix: string;
}

const emptyMeta: CatalogMeta = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1,
};

export default function CatalogPage({
  kind,
  title,
  itemLabel,
  permissionPrefix,
}: CatalogPageProps) {
  const permissions: string[] = JSON.parse(
    localStorage.getItem("permissions") || "[]",
  );

  const canCreate = permissions.includes(`${permissionPrefix}.create`);
  const canUpdate = permissions.includes(`${permissionPrefix}.update`);
  const canDelete = permissions.includes(`${permissionPrefix}.delete`);

  const [items, setItems] = useState<CatalogItem[]>([]);
  const [meta, setMeta] = useState<CatalogMeta>(emptyMeta);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [selectedItem, setSelectedItem] = useState<CatalogItem | null>(null);
  const [form, setForm] = useState<CatalogFormState>(emptyCatalogForm);
  const [formError, setFormError] = useState("");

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

  const fetchItems = useCallback(async () => {
    setLoading(true);

    try {
      const res = await getCatalogItems(kind, query);
      setItems(res.data.data || []);
      setMeta(res.data.meta || emptyMeta);
    } catch (error) {
      showError(handleApiError(error));
    } finally {
      setLoading(false);
    }
  }, [kind, query]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchItems();
  }, [fetchItems]);

  const resetPagination = () => {
    setMeta((prev) => ({ ...prev, page: 1 }));
  };

  const openCreateForm = () => {
    setSelectedItem(null);
    setForm(emptyCatalogForm);
    setFormError("");
    setShowForm(true);
  };

  const openEditForm = (item: CatalogItem) => {
    setSelectedItem(item);
    setForm({ name: item.name, isActive: item.isActive });
    setFormError("");
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setSelectedItem(null);
    setFormError("");
  };

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      setFormError("El nombre es obligatorio");
      return;
    }

    if (form.name.trim().length < 2) {
      setFormError("El nombre debe tener al menos 2 caracteres");
      return;
    }

    setSaving(true);

    try {
      if (selectedItem) {
        await updateCatalogItem(kind, selectedItem.id, {
          name: form.name,
          isActive: form.isActive,
        });
        showSuccess(`${itemLabel} actualizado correctamente`);
      } else {
        await createCatalogItem(kind, { name: form.name });
        showSuccess(`${itemLabel} creado correctamente`);
      }

      closeForm();
      await fetchItems();
    } catch (error) {
      showError(handleApiError(error));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: CatalogItem) => {
    try {
      await deleteCatalogItem(kind, item.id);
      showSuccess(`${itemLabel} desactivado correctamente`);
      await fetchItems();
    } catch (error) {
      showError(handleApiError(error));
    }
  };

  const handleActivate = async (item: CatalogItem) => {
    try {
      await updateCatalogItem(kind, item.id, { isActive: true });
      showSuccess(`${itemLabel} activado correctamente`);
      await fetchItems();
    } catch (error) {
      showError(handleApiError(error));
    }
  };

  return (
    <AppLayout>
      <div className="bg-[#0b1120] p-6 rounded-xl border border-slate-800">
        <div className="flex flex-col gap-4 mb-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-cyan-400">{title}</h1>
            <p className="text-sm text-slate-400 mt-1">
              {meta.total} registros encontrados
            </p>
          </div>

          {canCreate && (
            <button
              onClick={openCreateForm}
              className="inline-flex items-center justify-center gap-2 bg-cyan-500 px-4 py-2 rounded-lg hover:bg-cyan-600"
            >
              <Plus size={18} />
              Nuevo
            </button>
          )}
        </div>

        <CatalogFilters
          itemLabel={itemLabel}
          search={search}
          statusFilter={statusFilter}
          onSearchChange={(value) => {
            setSearch(value);
            resetPagination();
          }}
          onStatusFilterChange={(value) => {
            setStatusFilter(value);
            resetPagination();
          }}
        />

        <CatalogTable
          items={items}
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
        <CatalogFormModal
          itemLabel={itemLabel}
          selectedItem={selectedItem}
          form={form}
          formError={formError}
          saving={saving}
          onChange={setForm}
          onClearError={() => setFormError("")}
          onClose={closeForm}
          onSubmit={handleSubmit}
        />
      )}
    </AppLayout>
  );
}
