import { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Check,
  CreditCard,
  FileText,
  MapPin,
  PackageCheck,
  PackageOpen,
  Plane,
  Search,
  Ship,
  Truck,
} from "lucide-react";
import AppLayout from "../../layouts/AppLayout";
import {
  getMyPackageInvoice,
  getMyPackages,
  getPackageInvoice,
  getPackages,
  type PackageItem,
} from "../../api/packages";
import { handleApiError } from "../../utils/apiError";
import { showError } from "../../utils/alerts";
import { openPdfBlob } from "../../utils/downloadFile";
import { getClientName, toDateInput } from "../packages/package.helpers";

const statusSteps = [
  "Ingresado",
  "En Transito",
  "Casillero",
  "Aduana",
  "Listo para Retiro",
  "Retirado",
];

const isClientRole = () => {
  const roles: string[] = JSON.parse(localStorage.getItem("roles") || "[]");
  return roles.includes("CLIENT");
};

const normalize = (value?: string) =>
  (value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

const getStepIndex = (status?: string) => {
  const index = statusSteps.findIndex((step) => normalize(step) === normalize(status));
  return index >= 0 ? index : 0;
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
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-400 mb-3">
              <Truck size={22} />
            </div>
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

          <div className="space-y-2 max-h-[calc(100vh-280px)] overflow-y-auto pr-1">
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
                <PackageListItem
                  key={item.id}
                  item={item}
                  clientView={clientView}
                  selected={selectedPackage?.id === item.id}
                  onSelect={() => setSelectedPackage(item)}
                />
              ))}
          </div>
        </div>

        <div className="bg-[#0b1120] p-6 rounded-xl border border-slate-800 min-h-[560px]">
          {!selectedPackage ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400">
              <PackageOpen size={42} className="mb-3 text-slate-600" />
              Selecciona un paquete para ver el seguimiento
            </div>
          ) : (
            <PackageTrackingDetail
              selectedPackage={selectedPackage}
              clientView={clientView}
            />
          )}
        </div>
      </div>
    </AppLayout>
  );
}

function PackageListItem({
  item,
  selected,
  clientView,
  onSelect,
}: {
  item: PackageItem;
  selected: boolean;
  clientView: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      onClick={onSelect}
      className={`w-full text-left p-4 rounded-lg border transition ${
        selected
          ? "border-cyan-400 bg-cyan-500/10 shadow-[0_0_0_1px_rgba(34,211,238,0.15)]"
          : "border-slate-800 bg-[#020617] hover:border-slate-600"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-cyan-400">
            <PackageCheck size={18} />
          </div>
          <div>
            <div className="font-semibold">{item.code}</div>
            <div className="text-xs text-slate-500">
              {item.trackingNumber || "Sin tracking externo"}
            </div>
          </div>
        </div>
        <span className="px-2 py-1 text-xs rounded bg-cyan-500/10 text-cyan-400">
          {item.productStatus?.name || "-"}
        </span>
      </div>

      <div className="mt-3 text-sm text-slate-400">{item.description}</div>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        {!clientView && <span>{getClientName(item.client)}</span>}
        {item.shippingMethod && (
          <span className="inline-flex items-center gap-1 rounded bg-slate-800 px-2 py-1">
            {normalize(item.shippingMethod.code) === "sea" ? (
              <Ship size={13} />
            ) : (
              <Plane size={13} />
            )}
            {item.shippingMethod.name}
          </span>
        )}
      </div>
    </button>
  );
}

function PackageTrackingDetail({
  selectedPackage,
  clientView,
}: {
  selectedPackage: PackageItem;
  clientView: boolean;
}) {
  const currentStep = getStepIndex(selectedPackage.productStatus?.name);
  const isCancelled = normalize(selectedPackage.productStatus?.name) === "cancelado";
  const handleInvoice = async () => {
    try {
      const request = clientView ? getMyPackageInvoice : getPackageInvoice;
      const res = await request(selectedPackage.id);
      openPdfBlob(res.data, `factura-${selectedPackage.code}.pdf`);
    } catch (error) {
      showError(handleApiError(error));
    }
  };

  return (
    <div>
      <div className="flex flex-col gap-4 mb-6 md:flex-row md:items-start md:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400">
              <PackageCheck size={24} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">
                {selectedPackage.code}
              </h2>
              <p className="text-slate-400 mt-1">{selectedPackage.description}</p>
            </div>
          </div>
        </div>

        <span
          className={`px-3 py-2 text-sm rounded ${
            isCancelled
              ? "bg-red-500/10 text-red-400"
              : "bg-cyan-500/10 text-cyan-400"
          }`}
        >
          {selectedPackage.productStatus?.name || "-"}
        </span>
      </div>

      <TrackingProgress currentStep={currentStep} isCancelled={isCancelled} />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3 mt-6">
        <MetricCard
          icon={<PackageCheck size={16} />}
          label="Tracking"
          value={selectedPackage.trackingNumber || "Sin tracking externo"}
        />
        <MetricCard
          icon={<MapPin size={16} />}
          label="Ubicación"
          value={selectedPackage.currentLocation || "-"}
        />
        <MetricCard
          icon={<CalendarDays size={16} />}
          label="Entrega estimada"
          value={toDateInput(selectedPackage.estimatedDeliveryAt) || "-"}
        />
      </div>

      <div
        className={`mt-4 rounded-lg border p-4 ${
          selectedPackage.isPaid
            ? "border-emerald-500/20 bg-emerald-500/10"
            : "border-amber-500/20 bg-amber-500/10"
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className={`flex h-10 w-10 items-center justify-center rounded-lg ${
                selectedPackage.isPaid
                  ? "bg-emerald-500/15 text-emerald-300"
                  : "bg-amber-500/15 text-amber-300"
              }`}
            >
              <CreditCard size={18} />
            </div>
            <div>
              <div className="font-semibold">
                {selectedPackage.isPaid ? "Paquete pagado" : "Pago pendiente"}
              </div>
              <div className="text-sm text-slate-400">
                Total:{" "}
                {selectedPackage.totalAmount
                  ? `$${selectedPackage.totalAmount}`
                  : selectedPackage.shippingCost
                    ? `$${selectedPackage.shippingCost}`
                    : "-"}
              </div>
            </div>
          </div>
          <span
            className={`rounded px-3 py-1 text-sm ${
              selectedPackage.isPaid
                ? "bg-emerald-500/15 text-emerald-300"
                : "bg-amber-500/15 text-amber-300"
            }`}
          >
            {selectedPackage.isPaid ? "Pagado" : "Pendiente"}
          </span>
        </div>
        <button
          onClick={handleInvoice}
          className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-700 px-3 py-2 text-sm text-slate-200 hover:border-cyan-400 hover:text-cyan-300"
          title="Generar factura"
        >
          <FileText size={16} />
          Factura
        </button>
      </div>

      <div className="mt-6 rounded-lg border border-slate-800 p-5 bg-[#020617]/40">
        <h3 className="text-lg font-semibold text-cyan-400 mb-4">
          Detalle del paquete
        </h3>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Detail label="Cliente" value={getClientName(selectedPackage.client)} />
          <Detail label="Tipo" value={selectedPackage.productType?.name || "-"} />
          <Detail
            label="Método de envío"
            value={selectedPackage.shippingMethod?.name || "-"}
          />
          <Detail label="Código de barras" value={selectedPackage.barcode || "-"} />
          <Detail label="Cantidad" value={String(selectedPackage.quantity)} />
          <Detail
            label="Peso"
            value={selectedPackage.weight ? `${selectedPackage.weight} lb` : "-"}
          />
          <Detail
            label="Costo de envío"
            value={selectedPackage.shippingCost ? `$${selectedPackage.shippingCost}` : "-"}
          />
          <Detail
            label="Impuesto"
            value={selectedPackage.taxAmount ? `$${selectedPackage.taxAmount}` : "-"}
          />
          <Detail
            label="Total"
            value={selectedPackage.totalAmount ? `$${selectedPackage.totalAmount}` : "-"}
          />
          <Detail
            label="Recibido"
            value={toDateInput(selectedPackage.receivedAt) || "-"}
          />
          <Detail
            label="Entregado"
            value={toDateInput(selectedPackage.deliveredAt) || "-"}
          />
        </div>

        {selectedPackage.notes && (
          <div className="mt-4">
            <div className="text-sm text-slate-400">Notas</div>
            <div className="mt-1">{selectedPackage.notes}</div>
          </div>
        )}
      </div>
    </div>
  );
}

function TrackingProgress({
  currentStep,
  isCancelled,
}: {
  currentStep: number;
  isCancelled: boolean;
}) {
  const fillPercent =
    statusSteps.length <= 1 ? 0 : (currentStep / (statusSteps.length - 1)) * 100;

  return (
    <div className="rounded-xl border border-slate-800 bg-[#020617]/70 p-5">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-lg font-semibold text-white">Progreso</h3>
          <p className="text-sm text-slate-400">
            Paso {Math.min(currentStep + 1, statusSteps.length)} de{" "}
            {statusSteps.length}
          </p>
        </div>
        {isCancelled && (
          <span className="rounded bg-red-500/10 px-3 py-1 text-sm text-red-400">
            Cancelado
          </span>
        )}
      </div>

      <div className="overflow-x-auto pb-2">
        <div
          className="relative px-2 pb-2"
          style={{ minWidth: `${statusSteps.length * 112}px` }}
        >
          <div className="absolute left-8 right-8 top-5 h-1.5 rounded-full bg-slate-800" />
          <div
            className={`absolute left-8 top-5 h-1.5 rounded-full ${
              isCancelled ? "bg-red-500" : "bg-cyan-400"
            }`}
            style={{ width: `calc((100% - 4rem) * ${fillPercent / 100})` }}
          />

          <div
            className="relative grid gap-2"
            style={{ gridTemplateColumns: `repeat(${statusSteps.length}, minmax(0, 1fr))` }}
          >
            {statusSteps.map((step, index) => {
              const completed = !isCancelled && index < currentStep;
              const active = !isCancelled && index === currentStep;
              const reached = !isCancelled && index <= currentStep;

              return (
                <div key={step} className="flex min-w-0 flex-col items-center">
                  <div
                    className={`z-10 flex h-11 w-11 items-center justify-center rounded-full border-2 text-sm font-bold transition ${
                      active
                        ? "border-cyan-300 bg-cyan-500 text-white shadow-[0_0_0_5px_rgba(34,211,238,0.12)]"
                        : reached
                          ? "border-cyan-400 bg-cyan-500 text-white"
                          : "border-slate-700 bg-[#020617] text-slate-500"
                    }`}
                  >
                    {completed ? <Check size={18} /> : index + 1}
                  </div>
                  <div
                    className={`mt-3 text-center text-xs font-medium ${
                      reached ? "text-cyan-300" : "text-slate-500"
                    }`}
                  >
                    {step}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function MetricCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border border-slate-800 p-4 bg-[#020617]/40">
      <div className="flex items-center gap-2 text-slate-400 text-sm">
        {icon}
        {label}
      </div>
      <div className="mt-2 font-semibold">{value}</div>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-slate-900/40 p-3">
      <div className="text-sm text-slate-400">{label}</div>
      <div className="mt-1 font-medium">{value}</div>
    </div>
  );
}
