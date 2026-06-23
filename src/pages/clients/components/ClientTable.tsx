import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Pencil,
  RotateCcw,
  Trash2,
  UserRound,
} from "lucide-react";
import type { Client, ClientMeta } from "../../../api/clients";
import { getClientName } from "../client.helpers";

interface ClientTableProps {
  clients: Client[];
  meta: ClientMeta;
  loading: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  onEdit: (client: Client) => void;
  onDelete: (client: Client) => void;
  onActivate: (client: Client) => void;
  onPageChange: (page: number) => void;
}

export default function ClientTable({
  clients,
  meta,
  loading,
  canUpdate,
  canDelete,
  onEdit,
  onDelete,
  onActivate,
  onPageChange,
}: ClientTableProps) {
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-700 text-slate-400">
              <th className="p-3">Cliente</th>
              <th className="p-3">Contacto</th>
              <th className="p-3">Tipo</th>
              <th className="p-3">Acceso</th>
              <th className="p-3">Estado</th>
              <th className="p-3">Acciones</th>
            </tr>
          </thead>

          <tbody>
            {loading && (
              <tr>
                <td colSpan={6} className="p-6 text-center">
                  Cargando clientes...
                </td>
              </tr>
            )}

            {!loading && clients.length === 0 && (
              <tr>
                <td colSpan={6} className="p-6 text-center text-slate-400">
                  No se encontraron clientes
                </td>
              </tr>
            )}

            {!loading &&
              clients.map((client) => (
                <tr
                  key={client.id}
                  className="border-b border-slate-800 hover:bg-slate-800/40 transition"
                >
                  <td className="p-3">
                    <div className="font-semibold">{getClientName(client)}</div>
                    <div className="text-xs text-slate-400">{client.code}</div>
                  </td>

                  <td className="p-3">
                    <div>{client.email || "-"}</div>
                    <div className="text-xs text-slate-400">
                      {client.phone || "Sin teléfono"}
                    </div>
                  </td>

                  <td className="p-3">
                    <span className="inline-flex items-center gap-2 px-2 py-1 text-xs rounded bg-cyan-500/10 text-cyan-400">
                      {client.type === "COMPANY" ? (
                        <Building2 size={14} />
                      ) : (
                        <UserRound size={14} />
                      )}
                      {client.type === "COMPANY" ? "Empresa" : "Persona"}
                    </span>
                  </td>

                  <td className="p-3">
                    {client.user ? (
                      <div>
                        <span className="px-2 py-1 text-xs rounded bg-emerald-500/10 text-emerald-400">
                          Portal
                        </span>
                        <div className="mt-1 text-xs text-slate-400">
                          {client.user.email}
                        </div>
                      </div>
                    ) : (
                      <span className="px-2 py-1 text-xs rounded bg-slate-700 text-slate-300">
                        Solo paquetes
                      </span>
                    )}
                  </td>

                  <td className="p-3">
                    <span
                      className={`px-2 py-1 text-xs rounded ${
                        client.isActive
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-red-500/10 text-red-400"
                      }`}
                    >
                      {client.isActive ? "Activo" : "Inactivo"}
                    </span>
                  </td>

                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      {canUpdate && (
                        <button
                          onClick={() => onEdit(client)}
                          className="text-slate-400 hover:text-white transition"
                          title="Editar"
                        >
                          <Pencil size={16} />
                        </button>
                      )}

                      {canDelete && client.isActive && (
                        <button
                          onClick={() => onDelete(client)}
                          className="text-red-400 hover:text-red-300"
                          title="Desactivar"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}

                      {canUpdate && !client.isActive && (
                        <button
                          onClick={() => onActivate(client)}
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

      <div className="flex flex-col gap-3 mt-5 md:flex-row md:items-center md:justify-between">
        <span className="text-sm text-slate-400">
          Página {meta.page} de {Math.max(meta.totalPages, 1)}
        </span>

        <div className="flex gap-2">
          <button
            onClick={() => onPageChange(meta.page - 1)}
            disabled={meta.page <= 1}
            className="inline-flex items-center gap-2 px-3 py-2 rounded bg-slate-700 disabled:opacity-40"
          >
            <ChevronLeft size={16} />
            Anterior
          </button>

          <button
            onClick={() => onPageChange(meta.page + 1)}
            disabled={meta.page >= meta.totalPages}
            className="inline-flex items-center gap-2 px-3 py-2 rounded bg-slate-700 disabled:opacity-40"
          >
            Siguiente
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </>
  );
}
