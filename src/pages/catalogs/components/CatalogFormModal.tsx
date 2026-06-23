import type { CatalogItem } from "../../../api/catalogs";
import type { CatalogFormState } from "../catalog.types";

interface CatalogFormModalProps {
  itemLabel: string;
  selectedItem: CatalogItem | null;
  form: CatalogFormState;
  formError: string;
  saving: boolean;
  onChange: (form: CatalogFormState) => void;
  onClearError: () => void;
  onClose: () => void;
  onSubmit: () => void;
}

export default function CatalogFormModal({
  itemLabel,
  selectedItem,
  form,
  formError,
  saving,
  onChange,
  onClearError,
  onClose,
  onSubmit,
}: CatalogFormModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4">
      <div className="w-full max-w-md rounded-xl border border-slate-800 bg-[#0b1120] p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">
            {selectedItem ? `Editar ${itemLabel}` : `Nuevo ${itemLabel}`}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            X
          </button>
        </div>

        <label className="block text-sm text-slate-400 mb-1">Nombre</label>
        <input
          value={form.name}
          onChange={(event) => {
            onChange({ ...form, name: event.target.value });
            onClearError();
          }}
          className={`w-full p-3 rounded-lg bg-[#020617] border outline-none focus:border-cyan-400 ${
            formError ? "border-red-500" : "border-slate-700"
          }`}
          placeholder={`Nombre de ${itemLabel.toLowerCase()}`}
        />
        {formError && <p className="mt-1 text-xs text-red-400">{formError}</p>}

        {selectedItem && (
          <label className="flex items-center gap-2 mt-4 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(event) =>
                onChange({ ...form, isActive: event.target.checked })
              }
            />
            Activo
          </label>
        )}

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
