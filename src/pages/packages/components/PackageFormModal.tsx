import { Barcode } from "lucide-react";
import type { CatalogItem } from "../../../api/catalogs";
import type { Client } from "../../../api/clients";
import type { PackageItem } from "../../../api/packages";
import type { ShippingMethod } from "../../../api/shippingMethods";
import type { PackageFormState } from "../package.helpers";
import { getClientName } from "../package.helpers";

interface PackageFormModalProps {
  selectedPackage: PackageItem | null;
  form: PackageFormState;
  clients: Client[];
  statuses: CatalogItem[];
  types: CatalogItem[];
  shippingMethods: ShippingMethod[];
  taxRate: number;
  errors: Record<string, string>;
  saving: boolean;
  onChange: (name: keyof PackageFormState, value: string | boolean) => void;
  onClose: () => void;
  onSubmit: () => void;
}

export default function PackageFormModal({
  selectedPackage,
  form,
  clients,
  statuses,
  types,
  shippingMethods,
  taxRate,
  errors,
  saving,
  onChange,
  onClose,
  onSubmit,
}: PackageFormModalProps) {
  const selectedShippingMethod = shippingMethods.find(
    (method) => String(method.id) === form.shippingMethodId,
  );
  const estimatedShippingCost =
    selectedShippingMethod && Number(form.weight) > 0
      ? Number(form.weight) * Number(selectedShippingMethod.pricePerPound)
      : 0;
  const estimatedTaxAmount = estimatedShippingCost * (taxRate / 100);
  const estimatedTotal = estimatedShippingCost + estimatedTaxAmount;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-5xl max-h-[90vh] overflow-y-auto rounded-xl border border-slate-800 bg-[#0b1120] p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-semibold">
            {selectedPackage ? "Editar Paquete" : "Nuevo Paquete"}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            X
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="block text-sm text-slate-400 mb-1">Código</label>
            <input
              value={form.code}
              onChange={(event) => onChange("code", event.target.value)}
              placeholder="Auto si se deja vacío"
              className="w-full p-3 rounded-lg bg-[#020617] border border-slate-700 outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">
              Código de barras
            </label>
            <div className="relative">
              <Barcode
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
              />
              <input
                autoFocus={!selectedPackage}
                value={form.barcode}
                onChange={(event) => onChange("barcode", event.target.value)}
                placeholder="ABC123456"
                className="w-full p-3 pl-10 rounded-lg bg-[#020617] border border-slate-700 outline-none focus:border-cyan-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">
              Tracking Number
            </label>
            <input
              value={form.trackingNumber}
              onChange={(event) =>
                onChange("trackingNumber", event.target.value)
              }
              className="w-full p-3 rounded-lg bg-[#020617] border border-slate-700 outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">
              Cantidad
            </label>
            <input
              type="number"
              min="1"
              value={form.quantity}
              onChange={(event) => onChange("quantity", event.target.value)}
              className={`w-full p-3 rounded-lg bg-[#020617] border outline-none focus:border-cyan-400 ${
                errors.quantity ? "border-red-500" : "border-slate-700"
              }`}
            />
            {errors.quantity && (
              <p className="mt-1 text-xs text-red-400">{errors.quantity}</p>
            )}
          </div>

          <div className="md:col-span-3">
            <label className="block text-sm text-slate-400 mb-1">
              Descripción
            </label>
            <input
              value={form.description}
              onChange={(event) => onChange("description", event.target.value)}
              className={`w-full p-3 rounded-lg bg-[#020617] border outline-none focus:border-cyan-400 ${
                errors.description ? "border-red-500" : "border-slate-700"
              }`}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-400">{errors.description}</p>
            )}
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">Cliente</label>
            <select
              value={form.clientId}
              onChange={(event) => onChange("clientId", event.target.value)}
              className={`w-full p-3 rounded-lg bg-[#020617] border outline-none focus:border-cyan-400 ${
                errors.clientId ? "border-red-500" : "border-slate-700"
              }`}
            >
              <option value="">Selecciona cliente</option>
              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.code} - {getClientName(client)}
                </option>
              ))}
            </select>
            {errors.clientId && (
              <p className="mt-1 text-xs text-red-400">{errors.clientId}</p>
            )}
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">Estado</label>
            <select
              value={form.productStatusId}
              onChange={(event) =>
                onChange("productStatusId", event.target.value)
              }
              className={`w-full p-3 rounded-lg bg-[#020617] border outline-none focus:border-cyan-400 ${
                errors.productStatusId ? "border-red-500" : "border-slate-700"
              }`}
            >
              <option value="">Selecciona estado</option>
              {statuses.map((status) => (
                <option key={status.id} value={status.id}>
                  {status.name}
                </option>
              ))}
            </select>
            {errors.productStatusId && (
              <p className="mt-1 text-xs text-red-400">
                {errors.productStatusId}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">Tipo</label>
            <select
              value={form.productTypeId}
              onChange={(event) => onChange("productTypeId", event.target.value)}
              className={`w-full p-3 rounded-lg bg-[#020617] border outline-none focus:border-cyan-400 ${
                errors.productTypeId ? "border-red-500" : "border-slate-700"
              }`}
            >
              <option value="">Selecciona tipo</option>
              {types.map((type) => (
                <option key={type.id} value={type.id}>
                  {type.name}
                </option>
              ))}
            </select>
            {errors.productTypeId && (
              <p className="mt-1 text-xs text-red-400">
                {errors.productTypeId}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">
              Método de envío
            </label>
            <select
              value={form.shippingMethodId}
              onChange={(event) =>
                onChange("shippingMethodId", event.target.value)
              }
              className={`w-full p-3 rounded-lg bg-[#020617] border outline-none focus:border-cyan-400 ${
                errors.shippingMethodId ? "border-red-500" : "border-slate-700"
              }`}
            >
              <option value="">Selecciona método</option>
              {shippingMethods.map((method) => (
                <option key={method.id} value={method.id}>
                  {method.name} - ${method.pricePerPound}/lb
                </option>
              ))}
            </select>
            {errors.shippingMethodId && (
              <p className="mt-1 text-xs text-red-400">
                {errors.shippingMethodId}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">
              Peso/libras
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.weight}
              onChange={(event) => onChange("weight", event.target.value)}
              className={`w-full p-3 rounded-lg bg-[#020617] border outline-none focus:border-cyan-400 ${
                errors.weight ? "border-red-500" : "border-slate-700"
              }`}
            />
            {errors.weight && (
              <p className="mt-1 text-xs text-red-400">{errors.weight}</p>
            )}
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">
              Valor declarado
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.declaredValue}
              onChange={(event) =>
                onChange("declaredValue", event.target.value)
              }
              className="w-full p-3 rounded-lg bg-[#020617] border border-slate-700 outline-none focus:border-cyan-400"
            />
          </div>

          <div className="rounded-lg border border-slate-800 p-4">
            <div className="text-sm text-slate-400">Costo de envío</div>
            <div className="mt-2 text-xl font-semibold text-cyan-400">
              ${estimatedShippingCost.toFixed(2)}
            </div>
            <div className="mt-1 text-xs text-slate-500">
              {selectedShippingMethod
                ? `${form.weight || 0} lb x $${selectedShippingMethod.pricePerPound}`
                : "Selecciona método y libras"}
            </div>
          </div>

          <div className="rounded-lg border border-slate-800 p-4">
            <div className="text-sm text-slate-400">Total a facturar</div>
            <div className="mt-2 text-xl font-semibold text-emerald-400">
              ${estimatedTotal.toFixed(2)}
            </div>
            <div className="mt-1 text-xs text-slate-500">
              Incluye {taxRate}% de impuesto configurado
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">
              Ubicación actual
            </label>
            <input
              value={form.currentLocation}
              onChange={(event) =>
                onChange("currentLocation", event.target.value)
              }
              className="w-full p-3 rounded-lg bg-[#020617] border border-slate-700 outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">
              Recibido
            </label>
            <input
              type="date"
              value={form.receivedAt}
              onChange={(event) => onChange("receivedAt", event.target.value)}
              className="w-full p-3 rounded-lg bg-[#020617] border border-slate-700 outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">
              Entrega estimada
            </label>
            <input
              type="date"
              value={form.estimatedDeliveryAt}
              onChange={(event) =>
                onChange("estimatedDeliveryAt", event.target.value)
              }
              className="w-full p-3 rounded-lg bg-[#020617] border border-slate-700 outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">
              Entregado
            </label>
            <input
              type="date"
              value={form.deliveredAt}
              onChange={(event) => onChange("deliveredAt", event.target.value)}
              className="w-full p-3 rounded-lg bg-[#020617] border border-slate-700 outline-none focus:border-cyan-400"
            />
          </div>

          {selectedPackage && (
            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Estado del registro
              </label>
              <select
                value={form.isActive ? "true" : "false"}
                onChange={(event) =>
                  onChange("isActive", event.target.value === "true")
                }
                className="w-full p-3 rounded-lg bg-[#020617] border border-slate-700 outline-none focus:border-cyan-400"
              >
                <option value="true">Activo</option>
                <option value="false">Inactivo</option>
              </select>
            </div>
          )}

          <label className="flex items-center gap-2 rounded-lg border border-slate-800 p-4 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={form.isPaid}
              onChange={(event) => onChange("isPaid", event.target.checked)}
            />
            Registrar como pagado
          </label>

          <div className="md:col-span-3">
            <label className="block text-sm text-slate-400 mb-1">Notas</label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(event) => onChange("notes", event.target.value)}
              className="w-full p-3 rounded-lg bg-[#020617] border border-slate-700 outline-none focus:border-cyan-400"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600"
          >
            Cancelar
          </button>

          <button
            onClick={onSubmit}
            disabled={saving}
            className="px-4 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-600 disabled:opacity-50"
          >
            {saving ? "Guardando..." : "Guardar"}
          </button>
        </div>
      </div>
    </div>
  );
}
