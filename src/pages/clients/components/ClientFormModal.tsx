import type { Client, ClientType } from "../../../api/clients";
import type { ClientFormState, UserOption } from "../client.types";

interface ClientFormModalProps {
  selectedClient: Client | null;
  form: ClientFormState;
  users: UserOption[];
  errors: Record<string, string>;
  saving: boolean;
  onChange: (name: keyof ClientFormState, value: string | boolean) => void;
  onClose: () => void;
  onSubmit: () => void;
}

export default function ClientFormModal({
  selectedClient,
  form,
  users,
  errors,
  saving,
  onChange,
  onClose,
  onSubmit,
}: ClientFormModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-xl border border-slate-800 bg-[#0b1120] p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-xl font-semibold">
            {selectedClient ? "Editar Cliente" : "Nuevo Cliente"}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            X
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
              Tipo de cliente
            </label>
            <select
              value={form.type}
              onChange={(event) =>
                onChange("type", event.target.value as ClientType)
              }
              className="w-full p-3 rounded-lg bg-[#020617] border border-slate-700 outline-none focus:border-cyan-400"
            >
              <option value="PERSON">Persona</option>
              <option value="COMPANY">Empresa</option>
            </select>
          </div>

          {form.type === "PERSON" ? (
            <>
              <div>
                <label className="block text-sm text-slate-400 mb-1">
                  Nombre
                </label>
                <input
                  value={form.firstName}
                  onChange={(event) =>
                    onChange("firstName", event.target.value)
                  }
                  className={`w-full p-3 rounded-lg bg-[#020617] border outline-none focus:border-cyan-400 ${
                    errors.firstName ? "border-red-500" : "border-slate-700"
                  }`}
                />
                {errors.firstName && (
                  <p className="mt-1 text-xs text-red-400">
                    {errors.firstName}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm text-slate-400 mb-1">
                  Apellido
                </label>
                <input
                  value={form.lastName}
                  onChange={(event) => onChange("lastName", event.target.value)}
                  className={`w-full p-3 rounded-lg bg-[#020617] border outline-none focus:border-cyan-400 ${
                    errors.lastName ? "border-red-500" : "border-slate-700"
                  }`}
                />
                {errors.lastName && (
                  <p className="mt-1 text-xs text-red-400">
                    {errors.lastName}
                  </p>
                )}
              </div>
            </>
          ) : (
            <div className="md:col-span-2">
              <label className="block text-sm text-slate-400 mb-1">
                Nombre de empresa
              </label>
              <input
                value={form.companyName}
                onChange={(event) => onChange("companyName", event.target.value)}
                className={`w-full p-3 rounded-lg bg-[#020617] border outline-none focus:border-cyan-400 ${
                  errors.companyName ? "border-red-500" : "border-slate-700"
                }`}
              />
              {errors.companyName && (
                <p className="mt-1 text-xs text-red-400">
                  {errors.companyName}
                </p>
              )}
            </div>
          )}

          <div>
            <label className="block text-sm text-slate-400 mb-1">
              Tipo de documento
            </label>
            <input
              value={form.documentType}
              onChange={(event) => onChange("documentType", event.target.value)}
              placeholder="Cédula, RUC, pasaporte..."
              className="w-full p-3 rounded-lg bg-[#020617] border border-slate-700 outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">
              Número de documento
            </label>
            <input
              value={form.documentNumber}
              onChange={(event) =>
                onChange("documentNumber", event.target.value)
              }
              className="w-full p-3 rounded-lg bg-[#020617] border border-slate-700 outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">Correo</label>
            <input
              value={form.email}
              onChange={(event) => onChange("email", event.target.value)}
              className={`w-full p-3 rounded-lg bg-[#020617] border outline-none focus:border-cyan-400 ${
                errors.email ? "border-red-500" : "border-slate-700"
              }`}
            />
            {errors.email && (
              <p className="mt-1 text-xs text-red-400">{errors.email}</p>
            )}
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">
              Teléfono
            </label>
            <input
              value={form.phone}
              onChange={(event) => onChange("phone", event.target.value)}
              className="w-full p-3 rounded-lg bg-[#020617] border border-slate-700 outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">
              Teléfono secundario
            </label>
            <input
              value={form.secondaryPhone}
              onChange={(event) =>
                onChange("secondaryPhone", event.target.value)
              }
              className="w-full p-3 rounded-lg bg-[#020617] border border-slate-700 outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">País</label>
            <input
              value={form.country}
              onChange={(event) => onChange("country", event.target.value)}
              className="w-full p-3 rounded-lg bg-[#020617] border border-slate-700 outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">Ciudad</label>
            <input
              value={form.city}
              onChange={(event) => onChange("city", event.target.value)}
              className="w-full p-3 rounded-lg bg-[#020617] border border-slate-700 outline-none focus:border-cyan-400"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm text-slate-400 mb-1">
              Dirección
            </label>
            <input
              value={form.address}
              onChange={(event) => onChange("address", event.target.value)}
              className="w-full p-3 rounded-lg bg-[#020617] border border-slate-700 outline-none focus:border-cyan-400"
            />
          </div>

          <div className="md:col-span-2 rounded-lg border border-slate-800 p-4">
            <label className="flex items-center gap-2 text-sm text-slate-300">
              <input
                type="checkbox"
                checked={form.hasPortalAccess}
                onChange={(event) =>
                  onChange("hasPortalAccess", event.target.checked)
                }
              />
              Vincular a un usuario para acceso al portal
            </label>

            {form.hasPortalAccess && (
              <div className="mt-3">
                <select
                  value={form.userId}
                  onChange={(event) => onChange("userId", event.target.value)}
                  className={`w-full p-3 rounded-lg bg-[#020617] border outline-none focus:border-cyan-400 ${
                    errors.userId ? "border-red-500" : "border-slate-700"
                  }`}
                >
                  <option value="">Selecciona un usuario</option>
                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name || user.email} - {user.email}
                    </option>
                  ))}
                </select>
                {errors.userId && (
                  <p className="mt-1 text-xs text-red-400">{errors.userId}</p>
                )}
              </div>
            )}
          </div>

          {selectedClient && (
            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Estado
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

          <div className="md:col-span-2">
            <label className="block text-sm text-slate-400 mb-1">Notas</label>
            <textarea
              value={form.notes}
              onChange={(event) => onChange("notes", event.target.value)}
              rows={3}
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
