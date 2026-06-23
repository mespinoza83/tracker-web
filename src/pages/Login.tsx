import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { loginRequest } from "../api/auth";

interface LoginForm {
  email: string;
  password: string;
}

export default function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState<LoginForm>({
    email: "",
    password: "",
  });

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");

    if (token) {
      navigate("/dashboard");
    }
  }, [navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  // Traducción de errores
  const getErrorMessage = (message: string) => {
    switch (message) {
      case "Invalid credentials":
        return "Correo o contraseña incorrectos";
      case "User not found":
        return "El usuario no existe";
      case "Unauthorized":
        return "No tienes permisos para acceder";
      default:
        return "Ocurrió un error al iniciar sesión";
    }
  };

  // Login
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    setErrorMsg(null);
    setLoading(true);

    try {
      const res = await loginRequest(form);

      // Guardar datos correctos del backend
      localStorage.setItem("token", res.data.accessToken);
      localStorage.setItem("refreshToken", res.data.refreshToken);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      localStorage.setItem("roles", JSON.stringify(res.data.roles));
      localStorage.setItem("permissions", JSON.stringify(res.data.permissions));
      localStorage.setItem("modules", JSON.stringify(res.data.modules));

      navigate("/dashboard");
    } catch (error: any) {
      const message = error.response?.data?.message;
      setErrorMsg(getErrorMessage(message));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-[#020617] overflow-hidden">
      {/* BACKGROUND GLOW */}
      <div className="absolute w-[400px] h-[400px] bg-cyan-500 opacity-20 blur-3xl rounded-full top-[-100px] left-[-100px]" />
      <div className="absolute w-[300px] h-[300px] bg-blue-500 opacity-20 blur-3xl rounded-full bottom-[-100px] right-[-100px]" />

      {/* LOGIN CARD */}
      <div className="relative w-[380px] bg-white/5 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-[0_0_40px_rgba(0,255,255,0.1)] p-8">
        <h1 className="text-3xl font-bold text-center text-cyan-400 mb-2">
          TRACKER WEB
        </h1>

        <p className="text-center text-slate-400 mb-6">
          Plataforma de gestión en tiempo real
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* EMAIL */}
          <div>
            <label className="text-sm text-slate-400">Correo electrónico</label>
            <input
              type="email"
              name="email"
              placeholder="ejemplo@email.com"
              value={form.email}
              onChange={handleChange}
              className="w-full mt-1 p-3 rounded-lg bg-[#020617] border border-slate-700 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none transition"
            />
          </div>

          {/* PASSWORD */}
          <div>
            <label className="text-sm text-slate-400">Contraseña</label>
            <input
              type="password"
              name="password"
              placeholder="••••••••"
              value={form.password}
              onChange={handleChange}
              className="w-full mt-1 p-3 rounded-lg bg-[#020617] border border-slate-700 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 outline-none transition"
            />
          </div>

          {/* ERROR */}
          {errorMsg && (
            <div className="bg-red-500/10 border border-red-500 text-red-400 text-sm p-2 rounded-lg animate-pulse">
              {errorMsg}
            </div>
          )}

          {/* BUTTON */}
          <button
            type="submit"
            disabled={loading}
            className={`mt-4 p-3 rounded-lg font-semibold transition ${
              loading
                ? "bg-slate-600 cursor-not-allowed"
                : "bg-gradient-to-r from-cyan-500 to-blue-500 hover:scale-[1.02]"
            }`}
          >
            {loading ? "Ingresando..." : "Ingresar"}
          </button>
        </form>
      </div>
    </div>
  );
}
