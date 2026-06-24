import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  Boxes,
  CircleDollarSign,
  PackageCheck,
  Ship,
  TrendingUp,
  Truck,
  Users,
} from "lucide-react";
import AppLayout from "../layouts/AppLayout";
import { getClients } from "../api/clients";
import { getPackages, type PackageItem } from "../api/packages";
import { handleApiError } from "../utils/apiError";
import { showError } from "../utils/alerts";
import { getClientName } from "./packages/package.helpers";

interface ChartSlice {
  label: string;
  value: number;
  color: string;
}

const palette = ["#22d3ee", "#34d399", "#f59e0b", "#a78bfa", "#fb7185"];

export default function Dashboard() {
  const [packages, setPackages] = useState<PackageItem[]>([]);
  const [totalClients, setTotalClients] = useState(0);
  const [loading, setLoading] = useState(false);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);

    try {
      const [packagesRes, clientsRes] = await Promise.all([
        getPackages({ page: 1, limit: 100, isActive: true }),
        getClients({ page: 1, limit: 1, isActive: true }),
      ]);

      setPackages(packagesRes.data.data || []);
      setTotalClients(clientsRes.data.meta?.total || 0);
    } catch (error) {
      showError(handleApiError(error));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchDashboard();
  }, [fetchDashboard]);

  const stats = useMemo(() => buildDashboardStats(packages), [packages]);
  const revenue = stats.shippingRevenue.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });

  return (
    <AppLayout>
      <div className="space-y-5">
        <section className="rounded-xl border border-slate-800 bg-[#0b1120] p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-lg bg-cyan-500/10 px-3 py-2 text-sm text-cyan-300">
                <Activity size={16} />
                Operación en tiempo real
              </div>
              <h1 className="mt-4 text-3xl font-bold text-white">
                Dashboard logístico
              </h1>
              <p className="mt-2 max-w-2xl text-slate-400">
                Vista rápida del movimiento de paquetes, ingresos por envío,
                estados de operación y clientes activos.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:min-w-[640px]">
              <StatCard
                icon={<Boxes size={20} />}
                label="Paquetes"
                value={String(packages.length)}
                accent="text-cyan-300"
              />
              <StatCard
                icon={<Users size={20} />}
                label="Clientes"
                value={String(totalClients)}
                accent="text-emerald-300"
              />
              <StatCard
                icon={<CircleDollarSign size={20} />}
                label="Envíos"
                value={revenue}
                accent="text-amber-300"
              />
              <StatCard
                icon={<PackageCheck size={20} />}
                label="Retiro"
                value={String(stats.readyCount)}
                accent="text-violet-300"
              />
            </div>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.4fr_0.9fr]">
          <StatusBarChart data={stats.statusData} loading={loading} />
          <ProductTypeDonut data={stats.typeData} />
        </section>

        <section className="grid grid-cols-1 gap-5 xl:grid-cols-[0.9fr_1.1fr]">
          <ShippingMethodChart data={stats.shippingData} />
          <RecentPackages packages={packages.slice(0, 6)} />
        </section>
      </div>
    </AppLayout>
  );
}

function buildDashboardStats(packages: PackageItem[]) {
  const byStatus = groupBy(packages, (item) => item.productStatus?.name || "Sin estado");
  const byType = groupBy(packages, (item) => item.productType?.name || "Sin tipo");
  const byShipping = groupBy(
    packages,
    (item) => item.shippingMethod?.name || "Sin método",
  );

  return {
    statusData: toChartData(byStatus),
    typeData: toChartData(byType),
    shippingData: toChartData(byShipping),
    readyCount: packages.filter(
      (item) => item.productStatus?.name === "Listo para Retiro",
    ).length,
    shippingRevenue: packages.reduce(
      (total, item) => total + Number(item.shippingCost || 0),
      0,
    ),
  };
}

function groupBy<T>(items: T[], getKey: (item: T) => string) {
  return items.reduce<Record<string, number>>((acc, item) => {
    const key = getKey(item);
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {});
}

function toChartData(source: Record<string, number>): ChartSlice[] {
  return Object.entries(source).map(([label, value], index) => ({
    label,
    value,
    color: palette[index % palette.length],
  }));
}

function StatCard({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent: string;
}) {
  return (
    <div className="rounded-lg border border-slate-800 bg-[#020617] p-4">
      <div className={`mb-3 inline-flex rounded-lg bg-slate-800 p-2 ${accent}`}>
        {icon}
      </div>
      <div className="text-2xl font-bold text-white">{value}</div>
      <div className="mt-1 text-xs text-slate-400">{label}</div>
    </div>
  );
}

function StatusBarChart({
  data,
  loading,
}: {
  data: ChartSlice[];
  loading: boolean;
}) {
  const max = Math.max(...data.map((item) => item.value), 1);

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white">Paquetes por estado</h2>
          <p className="text-sm text-slate-400">
            Movimiento actual dentro del flujo operativo
          </p>
        </div>
        <TrendingUp className="text-cyan-400" size={22} />
      </div>

      <div className="space-y-4">
        {loading && <div className="text-slate-400">Cargando datos...</div>}
        {!loading && data.length === 0 && (
          <div className="text-slate-400">Sin paquetes activos.</div>
        )}
        {data.map((item) => (
          <div key={item.label}>
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="text-slate-300">{item.label}</span>
              <span className="font-semibold text-white">{item.value}</span>
            </div>
            <div className="h-3 rounded-full bg-slate-800">
              <div
                className="h-3 rounded-full"
                style={{
                  width: `${(item.value / max) * 100}%`,
                  background: item.color,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ProductTypeDonut({ data }: { data: ChartSlice[] }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  const slices = data.map((item, index) => {
    const previousValue = data
      .slice(0, index)
      .reduce((sum, current) => sum + current.value, 0);

    return {
      ...item,
      length: total ? (item.value / total) * circumference : 0,
      offset: total ? (previousValue / total) * circumference : 0,
    };
  });

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-6">
      <div className="mb-5">
        <h2 className="text-xl font-semibold text-white">Tipos de producto</h2>
        <p className="text-sm text-slate-400">Distribución del inventario activo</p>
      </div>

      <div className="flex flex-col items-center gap-5">
        <div className="relative h-48 w-48">
          <svg viewBox="0 0 190 190" className="-rotate-90">
            <circle
              cx="95"
              cy="95"
              r={radius}
              fill="none"
              stroke="#1e293b"
              strokeWidth="20"
            />
            {slices.map((item) => (
              <circle
                key={item.label}
                cx="95"
                cy="95"
                r={radius}
                fill="none"
                stroke={item.color}
                strokeWidth="20"
                strokeDasharray={`${item.length} ${circumference - item.length}`}
                strokeDashoffset={-item.offset}
                strokeLinecap="round"
              />
            ))}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-3xl font-bold text-white">{total}</div>
            <div className="text-xs text-slate-400">paquetes</div>
          </div>
        </div>

        <div className="grid w-full grid-cols-1 gap-2">
          {data.length === 0 && (
            <div className="text-center text-sm text-slate-400">
              Sin datos para mostrar.
            </div>
          )}
          {data.map((item) => (
            <div
              key={item.label}
              className="flex items-center justify-between rounded-lg bg-[#020617] px-3 py-2 text-sm"
            >
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ background: item.color }}
                />
                <span className="text-slate-300">{item.label}</span>
              </div>
              <span className="font-semibold text-white">{item.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ShippingMethodChart({ data }: { data: ChartSlice[] }) {
  const max = Math.max(...data.map((item) => item.value), 1);

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white">Métodos de envío</h2>
          <p className="text-sm text-slate-400">Aéreo, marítimo y próximos canales</p>
        </div>
        <Ship className="text-emerald-400" size={22} />
      </div>

      <div className="flex h-56 items-end gap-4">
        {data.length === 0 && (
          <div className="w-full self-center text-center text-sm text-slate-400">
            Sin datos para mostrar.
          </div>
        )}
        {data.map((item, index) => (
          <div key={item.label} className="flex flex-1 flex-col items-center gap-3">
            <div className="text-sm font-semibold text-white">{item.value}</div>
            <div className="flex h-36 w-full items-end rounded-lg bg-[#020617] p-2">
              <div
                className="w-full rounded-md"
                style={{
                  height: `${Math.max((item.value / max) * 100, 8)}%`,
                  background: palette[index % palette.length],
                }}
              />
            </div>
            <div className="flex items-center gap-1 text-xs text-slate-400">
              {item.label.toLowerCase().includes("mar") ? (
                <Ship size={13} />
              ) : (
                <Truck size={13} />
              )}
              {item.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function RecentPackages({ packages }: { packages: PackageItem[] }) {
  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1120] p-6">
      <div className="mb-5 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white">Paquetes recientes</h2>
          <p className="text-sm text-slate-400">
            Últimos registros activos en operación
          </p>
        </div>
        <Boxes className="text-violet-400" size={22} />
      </div>

      <div className="space-y-3">
        {packages.length === 0 && (
          <div className="text-sm text-slate-400">Sin paquetes recientes.</div>
        )}

        {packages.map((item) => (
          <div
            key={item.id}
            className="grid grid-cols-1 gap-3 rounded-lg border border-slate-800 bg-[#020617] p-4 md:grid-cols-[1fr_140px_120px]"
          >
            <div>
              <div className="font-semibold text-white">{item.code}</div>
              <div className="text-sm text-slate-400">{item.description}</div>
              <div className="mt-1 text-xs text-slate-500">
                {getClientName(item.client)}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Estado</div>
              <div className="mt-1 text-sm text-cyan-300">
                {item.productStatus?.name || "-"}
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500">Costo</div>
              <div className="mt-1 text-sm font-semibold text-emerald-300">
                {item.shippingCost ? `$${item.shippingCost}` : "-"}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
