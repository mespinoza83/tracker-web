import { useCallback, useEffect, useMemo, useState } from "react";
import { Pencil, Plus, RotateCcw, Search, Trash2 } from "lucide-react";
import AppLayout from "../../layouts/AppLayout";
import {
  createShippingMethod,
  deleteShippingMethod,
  getShippingMethods,
  updateShippingMethod,
  type ShippingMethod,
  type ShippingMethodMeta,
} from "../../api/shippingMethods";
import { handleApiError } from "../../utils/apiError";
import { showError, showSuccess } from "../../utils/alerts";

interface ShippingMethodForm {
  code: string;
  name: string;
  pricePerPound: string;
  isActive: boolean;
}

const emptyMeta: ShippingMethodMeta = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1,
};

const emptyForm: ShippingMethodForm = {
  code: "",
  name: "",
  pricePerPound: "",
  isActive: true,
};

export default function ShippingMethods() {
  const permissions: string[] = JSON.parse(
    localStorage.getItem("permissions") || "[]",
  );

  const canCreate = permissions.includes("catalogs.shipping-methods.create");
  const canUpdate = permissions.includes("catalogs.shipping-methods.update");
  const canDelete = permissions.includes("catalogs.shipping-methods.delete");

  const [items, setItems] = useState<ShippingMethod[]>([]);
  const [meta, setMeta] = useState<ShippingMethodMeta>(emptyMeta);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [selectedItem, setSelectedItem] = useState<ShippingMethod | null>(null);
  const [form, setForm] = useState<ShippingMethodForm>(emptyForm);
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

  const fetchItems = useCallback(async () => {
    setLoading(true);

    try {
      const res = await getShippingMethods(query);
      setItems(res.data.data || []);
      setMeta(res.data.meta || emptyMeta);
    } catch (error) {
      showError(handleApiError(error));
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchItems();
  }, [fetchItems]);

  const openCreateForm = () => {
    setSelectedItem(null);
    setForm(emptyForm);
    setErrors({});
    setShowForm(true);
  };

  const openEditForm = (item: ShippingMethod) => {
    setSelectedItem(item);
    setForm({
      code: item.code,
      name: item.name,
      pricePerPound: String(item.pricePerPound),
      isActive: item.isActive,
    });
    setErrors({});
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setSelectedItem(null);
    setErrors({});
  };

  const validate = () => {
    const nextErrors: Record<string, string> = {};

    if (!form.code.trim()) nextErrors.code = "El código es obligatorio";
    if (!form.name.trim()) nextErrors.name = "El nombre es obligatorio";
    if (!form.pricePerPound || Number(form.pricePerPound) <= 0) {
      nextErrors.pricePerPound = "El precio debe ser mayor a 0";
    }

    return nextErrors;
  };

  const handleSave = async () => {
    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSaving(true);

    try {
      const payload = {
        code: form.code,
        name: form.name,
        pricePerPound: Number(form.pricePerPound),
        ...(selectedItem && { isActive: form.isActive }),
      };

      if (selectedItem) {
        await updateShippingMethod(selectedItem.id, payload);
        showSuccess("Método de envío actualizado correctamente");
      } else {
        await createShippingMethod(payload);
        showSuccess("Método de envío creado correctamente");
      }

      closeForm();
      await fetchItems();
    } catch (error) {
      showError(handleApiError(error));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: ShippingMethod) => {
    try {
      await deleteShippingMethod(item.id);
      showSuccess("Método de envío desactivado correctamente");
      await fetchItems();
    } catch (error) {
      showError(handleApiError(error));
    }
  };

  const handleActivate = async (item: ShippingMethod) => {
    try {
      await updateShippingMethod(item.id, { isActive: true });
      showSuccess("Método de envío activado correctamente");
      await fetchItems();
    } catch (error) {
      showError(handleApiError(error));
    }
  };

  const resetPage = () => setMeta((prev) => ({ ...prev, page: 1 }));

  return (
    <AppLayout>
      <div className="bg-[#0b1120] p-6 rounded-xl border border-slate-800">
        <div className="flex flex-col gap-4 mb-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-cyan-400">
              Métodos de Envío
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Precio por libra para aereo, marítimo u otras modalidades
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

        <div className="grid grid-cols-1 gap-3 mb-4 md:grid-cols-[1fr_220px]">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                resetPage();
              }}
              placeholder="Buscar método de envío..."
              className="w-full p-3 pl-10 rounded-lg bg-[#020617] border border-slate-700 outline-none focus:border-cyan-400"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);
              resetPage();
            }}
            className="w-full p-3 rounded-lg bg-[#020617] border border-slate-700 outline-none focus:border-cyan-400"
          >
            <option value="all">Todos</option>
            <option value="active">Activos</option>
            <option value="inactive">Inactivos</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-700 text-slate-400">
                <th className="p-3">Código</th>
                <th className="p-3">Nombre</th>
                <th className="p-3">Precio por libra</th>
                <th className="p-3">Estado</th>
                <th className="p-3">Acciones</th>
              </tr>
            </thead>

            <tbody>
              {loading && (
                <tr>
                  <td colSpan={5} className="p-6 text-center">
                    Cargando métodos...
                  </td>
                </tr>
              )}

              {!loading && items.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-slate-400">
                    No se encontraron métodos de envío
                  </td>
                </tr>
              )}

              {!loading &&
                items.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-slate-800 hover:bg-slate-800/40 transition"
                  >
                    <td className="p-3 font-semibold">{item.code}</td>
                    <td className="p-3">{item.name}</td>
                    <td className="p-3">${item.pricePerPound}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-1 text-xs rounded ${
                          item.isActive
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-red-500/10 text-red-400"
                        }`}
                      >
                        {item.isActive ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        {canUpdate && (
                          <button
                            onClick={() => openEditForm(item)}
                            className="text-slate-400 hover:text-white"
                          >
                            <Pencil size={16} />
                          </button>
                        )}
                        {canDelete && item.isActive && (
                          <button
                            onClick={() => handleDelete(item)}
                            className="text-red-400 hover:text-red-300"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                        {canUpdate && !item.isActive && (
                          <button
                            onClick={() => handleActivate(item)}
                            className="text-emerald-400 hover:text-emerald-300"
                          >
                            <RotateCcw size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
          <div className="w-full max-w-md rounded-xl border border-slate-800 bg-[#0b1120] p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold">
                {selectedItem ? "Editar método" : "Nuevo método"}
              </h2>
              <button
                onClick={closeForm}
                className="text-slate-400 hover:text-white"
              >
                X
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-sm text-slate-400 mb-1">
                  Código
                </label>
                <input
                  value={form.code}
                  onChange={(event) => {
                    setForm((prev) => ({
                      ...prev,
                      code: event.target.value.toUpperCase(),
                    }));
                    setErrors((prev) => ({ ...prev, code: "" }));
                  }}
                  className={`w-full p-3 rounded-lg bg-[#020617] border outline-none focus:border-cyan-400 ${
                    errors.code ? "border-red-500" : "border-slate-700"
                  }`}
                />
                {errors.code && (
                  <p className="mt-1 text-xs text-red-400">{errors.code}</p>
                )}
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-1">
                  Nombre
                </label>
                <input
                  value={form.name}
                  onChange={(event) => {
                    setForm((prev) => ({ ...prev, name: event.target.value }));
                    setErrors((prev) => ({ ...prev, name: "" }));
                  }}
                  className={`w-full p-3 rounded-lg bg-[#020617] border outline-none focus:border-cyan-400 ${
                    errors.name ? "border-red-500" : "border-slate-700"
                  }`}
                />
                {errors.name && (
                  <p className="mt-1 text-xs text-red-400">{errors.name}</p>
                )}
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-1">
                  Precio por libra
                </label>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.pricePerPound}
                  onChange={(event) => {
                    setForm((prev) => ({
                      ...prev,
                      pricePerPound: event.target.value,
                    }));
                    setErrors((prev) => ({ ...prev, pricePerPound: "" }));
                  }}
                  className={`w-full p-3 rounded-lg bg-[#020617] border outline-none focus:border-cyan-400 ${
                    errors.pricePerPound
                      ? "border-red-500"
                      : "border-slate-700"
                  }`}
                />
                {errors.pricePerPound && (
                  <p className="mt-1 text-xs text-red-400">
                    {errors.pricePerPound}
                  </p>
                )}
              </div>

              {selectedItem && (
                <label className="flex items-center gap-2 text-sm text-slate-300">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        isActive: event.target.checked,
                      }))
                    }
                  />
                  Activo
                </label>
              )}
            </div>

            <div className="flex justify-end gap-2 mt-6">
              <button
                onClick={closeForm}
                className="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600"
              >
                Cancelar
              </button>

              <button
                onClick={handleSave}
                disabled={saving}
                className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-600 disabled:opacity-50"
              >
                {saving ? "Guardando..." : "Guardar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  );
}
