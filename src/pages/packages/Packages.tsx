import { useCallback, useEffect, useMemo, useState } from "react";
import { CreditCard, FileText, Pencil, Plus, RotateCcw, Search, Trash2 } from "lucide-react";
import AppLayout from "../../layouts/AppLayout";
import { getCatalogItems, type CatalogItem, type CatalogMeta } from "../../api/catalogs";
import { getClients, type Client } from "../../api/clients";
import {
  createPackage,
  deletePackage,
  getPackageInvoice,
  getPackages,
  payPackage,
  updatePackage,
  type PackageItem,
} from "../../api/packages";
import {
  getShippingMethods,
  type ShippingMethod,
} from "../../api/shippingMethods";
import { getSettings } from "../../api/settings";
import { handleApiError } from "../../utils/apiError";
import { showError, showSuccess } from "../../utils/alerts";
import { openPdfBlob } from "../../utils/downloadFile";
import PackageFormModal from "./components/PackageFormModal";
import {
  buildPackagePayload,
  emptyPackageForm,
  getClientName,
  getPackageForm,
  validatePackageForm,
  type PackageFormState,
} from "./package.helpers";

const emptyMeta: CatalogMeta = {
  page: 1,
  limit: 10,
  total: 0,
  totalPages: 1,
};

export default function Packages() {
  const permissions: string[] = JSON.parse(
    localStorage.getItem("permissions") || "[]",
  );

  const canCreate = permissions.includes("packages.create");
  const canUpdate = permissions.includes("packages.update");
  const canDelete = permissions.includes("packages.delete");

  const [items, setItems] = useState<PackageItem[]>([]);
  const [clients, setClients] = useState<Client[]>([]);
  const [statuses, setStatuses] = useState<CatalogItem[]>([]);
  const [types, setTypes] = useState<CatalogItem[]>([]);
  const [shippingMethods, setShippingMethods] = useState<ShippingMethod[]>([]);
  const [taxRate, setTaxRate] = useState(0);
  const [meta, setMeta] = useState<CatalogMeta>(emptyMeta);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<PackageItem | null>(
    null,
  );
  const [form, setForm] = useState<PackageFormState>(emptyPackageForm);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const query = useMemo(() => {
    const nextQuery: {
      page: number;
      limit: number;
      search?: string;
      productStatusId?: number;
      isActive: boolean;
    } = {
      page: meta.page,
      limit: meta.limit,
      isActive: true,
    };

    if (search.trim()) nextQuery.search = search.trim();
    if (statusFilter) nextQuery.productStatusId = Number(statusFilter);

    return nextQuery;
  }, [meta.limit, meta.page, search, statusFilter]);

  const fetchPackages = useCallback(async () => {
    setLoading(true);

    try {
      const res = await getPackages(query);
      setItems(res.data.data || []);
      setMeta(res.data.meta || emptyMeta);
    } catch (error) {
      showError(handleApiError(error));
    } finally {
      setLoading(false);
    }
  }, [query]);

  const fetchOptions = useCallback(async () => {
    try {
      const [clientsRes, statusesRes, typesRes, shippingMethodsRes, settingsRes] =
        await Promise.all([
        getClients({ page: 1, limit: 100, isActive: true }),
        getCatalogItems("product-statuses", { page: 1, limit: 100, isActive: true }),
        getCatalogItems("product-types", { page: 1, limit: 100, isActive: true }),
        getShippingMethods({ page: 1, limit: 100, isActive: true }),
        getSettings(),
      ]);

      setClients(clientsRes.data.data || []);
      setStatuses(statusesRes.data.data || []);
      setTypes(typesRes.data.data || []);
      setShippingMethods(shippingMethodsRes.data.data || []);
      setTaxRate(Number(settingsRes.data.taxRate || 0));
    } catch (error) {
      showError(handleApiError(error));
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchPackages();
  }, [fetchPackages]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchOptions();
  }, [fetchOptions]);

  const resetPage = () => setMeta((prev) => ({ ...prev, page: 1 }));

  const openCreateForm = () => {
    setSelectedPackage(null);
    setForm(emptyPackageForm);
    setErrors({});
    setShowForm(true);
  };

  const openEditForm = (item: PackageItem) => {
    setSelectedPackage(item);
    setForm(getPackageForm(item));
    setErrors({});
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setSelectedPackage(null);
    setErrors({});
  };

  const handleFormChange = (
    name: keyof PackageFormState,
    value: string | boolean,
  ) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSave = async () => {
    const validationErrors = validatePackageForm(form);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSaving(true);

    try {
      if (selectedPackage) {
        await updatePackage(
          selectedPackage.id,
          buildPackagePayload(form, Boolean(selectedPackage)),
        );
        showSuccess("Paquete actualizado correctamente");
      } else {
        await createPackage(buildPackagePayload(form, false));
        showSuccess("Paquete creado correctamente");
      }

      closeForm();
      await fetchPackages();
    } catch (error) {
      showError(handleApiError(error));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: PackageItem) => {
    try {
      await deletePackage(item.id);
      showSuccess("Paquete desactivado correctamente");
      await fetchPackages();
    } catch (error) {
      showError(handleApiError(error));
    }
  };

  const handlePay = async (item: PackageItem) => {
    try {
      await payPackage(item.id);
      showSuccess("Pago registrado correctamente");
      await fetchPackages();
    } catch (error) {
      showError(handleApiError(error));
    }
  };

  const handleInvoice = async (item: PackageItem) => {
    try {
      const res = await getPackageInvoice(item.id);
      openPdfBlob(res.data, `factura-${item.code}.pdf`);
    } catch (error) {
      showError(handleApiError(error));
    }
  };

  const handleActivate = async (item: PackageItem) => {
    try {
      await updatePackage(item.id, { isActive: true });
      showSuccess("Paquete activado correctamente");
      await fetchPackages();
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
              Administración de Paquetes
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              {meta.total} paquetes activos encontrados
            </p>
          </div>

          {canCreate && (
            <button
              onClick={openCreateForm}
              className="inline-flex items-center justify-center gap-2 bg-cyan-500 px-4 py-2 rounded-lg hover:bg-cyan-600"
            >
              <Plus size={18} />
              Nuevo Paquete
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 mb-4 md:grid-cols-[1fr_240px]">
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
              placeholder="Buscar por código, tracking, cliente o ubicación..."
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
            <option value="">Todos los estados</option>
            {statuses.map((status) => (
              <option key={status.id} value={status.id}>
                {status.name}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-700 text-slate-400">
                <th className="p-3">Paquete</th>
                <th className="p-3">Cliente</th>
                <th className="p-3">Estado</th>
                <th className="p-3">Tipo</th>
                <th className="p-3">Envío</th>
                <th className="p-3">Costo</th>
                <th className="p-3">Pago</th>
                <th className="p-3">Ubicación</th>
                <th className="p-3">Acciones</th>
              </tr>
            </thead>

            <tbody>
              {loading && (
                <tr>
                  <td colSpan={9} className="p-6 text-center">
                    Cargando paquetes...
                  </td>
                </tr>
              )}

              {!loading && items.length === 0 && (
                <tr>
                  <td colSpan={9} className="p-6 text-center text-slate-400">
                    No se encontraron paquetes
                  </td>
                </tr>
              )}

              {!loading &&
                items.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-slate-800 hover:bg-slate-800/40 transition"
                  >
                    <td className="p-3">
                      <div className="font-semibold">{item.code}</div>
                      <div className="text-xs text-slate-400">
                        {item.trackingNumber || item.description}
                      </div>
                      {item.barcode && (
                        <div className="text-xs text-slate-500">
                          Barcode: {item.barcode}
                        </div>
                      )}
                    </td>
                    <td className="p-3">{getClientName(item.client)}</td>
                    <td className="p-3">
                      <span className="px-2 py-1 text-xs rounded bg-cyan-500/10 text-cyan-400">
                        {item.productStatus?.name || "-"}
                      </span>
                    </td>
                    <td className="p-3">{item.productType?.name || "-"}</td>
                    <td className="p-3">{item.shippingMethod?.name || "-"}</td>
                    <td className="p-3">
                      {item.totalAmount ? `$${item.totalAmount}` : item.shippingCost ? `$${item.shippingCost}` : "-"}
                    </td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-1 text-xs rounded ${
                          item.isPaid
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-amber-500/10 text-amber-400"
                        }`}
                      >
                        {item.isPaid ? "Pagado" : "Pendiente"}
                      </span>
                    </td>
                    <td className="p-3">{item.currentLocation || "-"}</td>
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        {canUpdate && (
                          <button
                            onClick={() => openEditForm(item)}
                            className="text-slate-400 hover:text-white"
                            title="Editar"
                          >
                            <Pencil size={16} />
                          </button>
                        )}
                        {canUpdate && !item.isPaid && (
                          <button
                            onClick={() => handlePay(item)}
                            className="text-emerald-400 hover:text-emerald-300"
                            title="Registrar pago"
                          >
                            <CreditCard size={16} />
                          </button>
                        )}
                        <button
                          onClick={() => handleInvoice(item)}
                          className="text-cyan-400 hover:text-cyan-300"
                          title="Generar factura"
                        >
                          <FileText size={16} />
                        </button>
                        {canDelete && item.isActive && (
                          <button
                            onClick={() => handleDelete(item)}
                            className="text-red-400 hover:text-red-300"
                            title="Desactivar"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                        {canUpdate && !item.isActive && (
                          <button
                            onClick={() => handleActivate(item)}
                            className="text-emerald-400 hover:text-emerald-300"
                            title="Activar"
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

        <div className="flex justify-between mt-5">
          <span className="text-sm text-slate-400">
            Página {meta.page} de {Math.max(meta.totalPages, 1)}
          </span>
          <div className="flex gap-2">
            <button
              onClick={() => setMeta((prev) => ({ ...prev, page: prev.page - 1 }))}
              disabled={meta.page <= 1}
              className="px-3 py-2 rounded bg-slate-700 disabled:opacity-40"
            >
              Anterior
            </button>
            <button
              onClick={() => setMeta((prev) => ({ ...prev, page: prev.page + 1 }))}
              disabled={meta.page >= meta.totalPages}
              className="px-3 py-2 rounded bg-slate-700 disabled:opacity-40"
            >
              Siguiente
            </button>
          </div>
        </div>
      </div>

      {showForm && (
        <PackageFormModal
          selectedPackage={selectedPackage}
          form={form}
          clients={clients}
          statuses={statuses}
          types={types}
          shippingMethods={shippingMethods}
          taxRate={taxRate}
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
