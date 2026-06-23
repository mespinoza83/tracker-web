import { Pencil, RotateCcw, Trash2 } from "lucide-react";
import type { CatalogItem, CatalogMeta } from "../../../api/catalogs";

interface CatalogTableProps {
  items: CatalogItem[];
  meta: CatalogMeta;
  loading: boolean;
  canUpdate: boolean;
  canDelete: boolean;
  onEdit: (item: CatalogItem) => void;
  onDelete: (item: CatalogItem) => void;
  onActivate: (item: CatalogItem) => void;
  onPageChange: (page: number) => void;
}

export default function CatalogTable({
  items,
  meta,
  loading,
  canUpdate,
  canDelete,
  onEdit,
  onDelete,
  onActivate,
  onPageChange,
}: CatalogTableProps) {
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-700 text-slate-400">
              <th className="p-3">Nombre</th>
              <th className="p-3">Estado</th>
              <th className="p-3">Actualizado</th>
              <th className="p-3">Acciones</th>
            </tr>
          </thead>

          <tbody>
            {loading && (
              <tr>
                <td colSpan={4} className="p-6 text-center">
                  Cargando catálogo...
                </td>
              </tr>
            )}

            {!loading && items.length === 0 && (
              <tr>
                <td colSpan={4} className="p-6 text-center text-slate-400">
                  No se encontraron registros
                </td>
              </tr>
            )}

            {!loading &&
              items.map((item) => (
                <tr
                  key={item.id}
                  className="border-b border-slate-800 hover:bg-slate-800/40 transition"
                >
                  <td className="p-3 font-semibold">{item.name}</td>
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
                  <td className="p-3 text-sm text-slate-400">
                    {item.updatedAt
                      ? new Date(item.updatedAt).toLocaleDateString()
                      : "-"}
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      {canUpdate && (
                        <button
                          onClick={() => onEdit(item)}
                          className="text-slate-400 hover:text-white transition"
                          title="Editar"
                        >
                          <Pencil size={16} />
                        </button>
                      )}

                      {canDelete && item.isActive && (
                        <button
                          onClick={() => onDelete(item)}
                          className="text-red-400 hover:text-red-300"
                          title="Desactivar"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}

                      {canUpdate && !item.isActive && (
                        <button
                          onClick={() => onActivate(item)}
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
            className="px-3 py-2 rounded bg-slate-700 disabled:opacity-40"
          >
            Anterior
          </button>

          <button
            onClick={() => onPageChange(meta.page + 1)}
            disabled={meta.page >= meta.totalPages}
            className="px-3 py-2 rounded bg-slate-700 disabled:opacity-40"
          >
            Siguiente
          </button>
        </div>
      </div>
    </>
  );
}
