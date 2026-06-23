import { LogOut } from "lucide-react";

export default function Topbar() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const logout = () => {
    localStorage.clear();
    window.location.href = "/";
  };

  return (
    <div className="flex justify-between items-center p-4 border-b border-slate-800">
      {/* TÍTULO */}
      <h2 className="text-xl font-semibold">Bienvenido</h2>

      {/* USER + LOGOUT */}
      <div className="flex items-center gap-4">
        {/* USER CARD */}
        <div className="flex flex-col bg-[#0b1120] px-4 py-2 rounded-xl">
          <span className="text-sm font-semibold text-white">
            {user.name || "Usuario"}
          </span>

          <span className="text-xs text-slate-400">
            {user.email || "correo@email.com"}
          </span>
        </div>

        {/*LOGOUT ICON */}
        <button
          onClick={logout}
          className="p-2 rounded-full bg-slate-800 text-slate-400 hover:text-white hover:bg-red-500/20 hover:text-red-400 transition"
          title="Cerrar sesión"
        >
          <LogOut size={18} />
        </button>
      </div>
    </div>
  );
}
