import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, MapPin, PackageCheck, Search } from "lucide-react";
import AppLayout from "../../layouts/AppLayout";
import {
  getMyPackages,
  getPackages,
  type PackageItem,
} from "../../api/packages";
import { handleApiError } from "../../utils/apiError";
import { showError } from "../../utils/alerts";
import { getClientName, toDateInput } from "../packages/package.helpers";

const isClientRole = () => {
  const roles: string[] = JSON.parse(localStorage.getItem("roles") || "[]");
  return roles.includes("CLIENT");
};

export default function Tracking() {
  const [items, setItems] = useState<PackageItem[]>([]);
  const [selectedPackage, setSelectedPackage] = useState<PackageItem | null>(
    null,
  );
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const clientView = useMemo(() => isClientRole(), []);

  const fetchItems = useCallback(async () => {
    setLoading(true);

    try {
      const request = clientView ? getMyPackages : getPackages;
      const res = await request({
        page: 1,
        limit: 50,
        isActive: true,
        ...(search.trim() && { search: search.trim() }),
      });

      const packages = res.data.data || [];
      setItems(packages);
      setSelectedPackage((current) => current || packages[0] || null);
    } catch (error) {
      showError(handleApiError(error));
    } finally {
      setLoading(false);
    }
  }, [clientView, search]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchItems();
  }, [fetchItems]);

  return (
    <AppLayout>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[420px_1fr]">
        <div className="bg-[#0b1120] p-6 rounded-xl border border-slate-800">
          <div className="mb-5">
            <h1 className="text-2xl font-bold text-cyan-400">Tracking</h1>
            <p className="text-sm text-slate-400 mt-1">
              {clientView
                ? "Seguimiento de tus paquetes"
                : "Consulta operativa de paquetes"}
            </p>
          </div>

          <div className="relative mb-4">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Buscar código, tracking o ubicación..."
              className="w-full p-3 pl-10 rounded-lg bg-[#020617] border border-slate-700 outline-none focus:border-cyan-400"
            />
          </div>

          <div className="space-y-2 max-h-[calc(100vh-260px)] overflow-y-auto pr-1">
            {loading && (
              <div className="p-4 text-center text-slate-400">
                Cargando paquetes...
              </div>
            )}

            {!loading && items.length === 0 && (
              <div className="p-4 text-center text-slate-400">
                No se encontraron paquetes
              </div>
            )}

            {!loading &&
              items.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setSelectedPackage(item)}
                  className={`w-full text-left p-4 rounded-lg border transition ${
                    selectedPackage?.id === item.id
                      ? "border-cyan-400 bg-cyan-500/10"
                      : "border-slate-800 bg-[#020617] hover:border-slate-600"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold">{item.code}</span>
                    <span className="px-2 py-1 text-xs rounded bg-cyan-500/10 text-cyan-400">
                      {item.productStatus?.name || "-"}
                    </span>
                  </div>
                  <div className="mt-1 text-sm text-slate-400">
                    {item.trackingNumber || item.description}
                  </div>
                  {!clientView && (
                    <div className="mt-1 text-xs text-slate-500">
                      {getClientName(item.client)}
                    </div>
                  )}
                </button>
              ))}
          </div>
        </div>

        <div className="bg-[#0b1120] p-6 rounded-xl border border-slate-800 min-h-[520px]">
          {!selectedPackage ? (
            <div className="h-full flex items-center justify-center text-slate-400">
              Selecciona un paquete para ver el seguimiento
            </div>
          ) : (
            <div>
              <div className="flex flex-col gap-4 mb-6 md:flex-row md:items-start md:justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-white">
                    {selectedPackage.code}
                  </h2>
                  <p className="text-slate-400 mt-1">
                    {selectedPackage.description}
                  </p>
                </div>

                <span className="px-3 py-2 text-sm rounded bg-cyan-500/10 text-cyan-400">
                  {selectedPackage.productStatus?.name || "-"}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-lg border border-slate-800 p-4">
                  <div className="flex items-center gap-2 text-slate-400 text-sm">
                    <PackageCheck size={16} />
                    Tracking
                  </div>
                  <div className="mt-2 font-semibold">
                    {selectedPackage.trackingNumber || "Sin tracking externo"}
                  </div>
                </div>

                <div className="rounded-lg border border-slate-800 p-4">
                  <div className="flex items-center gap-2 text-slate-400 text-sm">
                    <MapPin size={16} />
                    Ubicación
                  </div>
                  <div className="mt-2 font-semibold">
                    {selectedPackage.currentLocation || "-"}
                  </div>
                </div>

                <div className="rounded-lg border border-slate-800 p-4">
                  <div className="flex items-center gap-2 text-slate-400 text-sm">
                    <CalendarDays size={16} />
                    Entrega estimada
                  </div>
                  <div className="mt-2 font-semibold">
                    {toDateInput(selectedPackage.estimatedDeliveryAt) || "-"}
                  </div>
                </div>
              </div>

              <div className="mt-6 rounded-lg border border-slate-800 p-5">
                <h3 className="text-lg font-semibold text-cyan-400 mb-4">
                  Detalle del paquete
                </h3>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <Detail label="Cliente" value={getClientName(selectedPackage.client)} />
                  <Detail label="Tipo" value={selectedPackage.productType?.name || "-"} />
                  <Detail label="Método de envío" value={selectedPackage.shippingMethod?.name || "-"} />
                  <Detail label="Cantidad" value={String(selectedPackage.quantity)} />
                  <Detail label="Peso" value={selectedPackage.weight ? `${selectedPackage.weight} lb` : "-"} />
                  <Detail label="Costo de envío" value={selectedPackage.shippingCost ? `$${selectedPackage.shippingCost}` : "-"} />
                  <Detail label="Recibido" value={toDateInput(selectedPackage.receivedAt) || "-"} />
                  <Detail label="Entregado" value={toDateInput(selectedPackage.deliveredAt) || "-"} />
                </div>

                {selectedPackage.notes && (
                  <div className="mt-4">
                    <div className="text-sm text-slate-400">Notas</div>
                    <div className="mt-1">{selectedPackage.notes}</div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-sm text-slate-400">{label}</div>
      <div className="mt-1 font-medium">{value}</div>
    </div>
  );
}
