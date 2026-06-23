import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import AppLayout from "../../layouts/AppLayout";
import { getSettings, updateSettings } from "../../api/settings";
import { handleApiError } from "../../utils/apiError";
import { showError, showSuccess } from "../../utils/alerts";

interface SettingsForm {
  companyName: string;
  taxRate: string;
  currency: string;
  email: string;
  phone: string;
  address: string;
}

const emptyForm: SettingsForm = {
  companyName: "",
  taxRate: "0",
  currency: "USD",
  email: "",
  phone: "",
  address: "",
};

export default function Settings() {
  const permissions: string[] = JSON.parse(
    localStorage.getItem("permissions") || "[]",
  );

  const canUpdate = permissions.includes("settings.update");
  const [form, setForm] = useState<SettingsForm>(emptyForm);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);

      try {
        const res = await getSettings();
        setForm({
          companyName: res.data.companyName || "",
          taxRate: String(res.data.taxRate ?? "0"),
          currency: res.data.currency || "USD",
          email: res.data.email || "",
          phone: res.data.phone || "",
          address: res.data.address || "",
        });
      } catch (requestError) {
        showError(handleApiError(requestError));
      } finally {
        setLoading(false);
      }
    };

    void fetchSettings();
  }, []);

  const handleChange = (name: keyof SettingsForm, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
  };

  const handleSave = async () => {
    if (!form.companyName.trim()) {
      setError("El nombre de la empresa es obligatorio");
      return;
    }

    setSaving(true);

    try {
      await updateSettings({
        companyName: form.companyName,
        taxRate: Number(form.taxRate),
        currency: form.currency,
        email: form.email,
        phone: form.phone,
        address: form.address,
      });

      showSuccess("Configuración actualizada correctamente");
    } catch (requestError) {
      showError(handleApiError(requestError));
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppLayout>
      <div className="bg-[#0b1120] p-6 rounded-xl border border-slate-800">
        <div className="flex flex-col gap-4 mb-6 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-cyan-400">
              Configuración
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Datos generales de empresa e impuesto
            </p>
          </div>

          {canUpdate && (
            <button
              onClick={handleSave}
              disabled={saving || loading}
              className="inline-flex items-center justify-center gap-2 bg-cyan-500 px-4 py-2 rounded-lg hover:bg-cyan-600 disabled:opacity-50"
            >
              <Save size={18} />
              {saving ? "Guardando..." : "Guardar"}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm text-slate-400 mb-1">
              Nombre de empresa
            </label>
            <input
              value={form.companyName}
              disabled={!canUpdate}
              onChange={(event) => handleChange("companyName", event.target.value)}
              className={`w-full p-3 rounded-lg bg-[#020617] border outline-none focus:border-cyan-400 ${
                error ? "border-red-500" : "border-slate-700"
              }`}
            />
            {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">
              Impuesto (%)
            </label>
            <input
              type="number"
              min="0"
              max="100"
              step="0.01"
              value={form.taxRate}
              disabled={!canUpdate}
              onChange={(event) => handleChange("taxRate", event.target.value)}
              className="w-full p-3 rounded-lg bg-[#020617] border border-slate-700 outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">Moneda</label>
            <input
              value={form.currency}
              disabled={!canUpdate}
              maxLength={3}
              onChange={(event) =>
                handleChange("currency", event.target.value.toUpperCase())
              }
              className="w-full p-3 rounded-lg bg-[#020617] border border-slate-700 outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">Correo</label>
            <input
              value={form.email}
              disabled={!canUpdate}
              onChange={(event) => handleChange("email", event.target.value)}
              className="w-full p-3 rounded-lg bg-[#020617] border border-slate-700 outline-none focus:border-cyan-400"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">Teléfono</label>
            <input
              value={form.phone}
              disabled={!canUpdate}
              onChange={(event) => handleChange("phone", event.target.value)}
              className="w-full p-3 rounded-lg bg-[#020617] border border-slate-700 outline-none focus:border-cyan-400"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm text-slate-400 mb-1">
              Dirección
            </label>
            <textarea
              rows={3}
              value={form.address}
              disabled={!canUpdate}
              onChange={(event) => handleChange("address", event.target.value)}
              className="w-full p-3 rounded-lg bg-[#020617] border border-slate-700 outline-none focus:border-cyan-400"
            />
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
