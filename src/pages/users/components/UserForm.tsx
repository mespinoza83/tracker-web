import { useState, useEffect, useRef } from "react";
import { getRoles } from "../../../api/roles";

export interface UserFormData {
  name: string;
  email: string;
  password: string;
  roleIds: number[];
  isActive: boolean;
}

interface Role {
  id: number;
  name: string;
}

interface UserFormProps {
  initialData?: any;
  onSubmit: (
    data: UserFormData,
    setErrors: (errors: Record<string, string>) => void,
  ) => void;
  onCancel: () => void;
  loading?: boolean;
}

export default function UserForm({
  initialData,
  onSubmit,
  onCancel,
  loading = false,
}: UserFormProps) {
  const [roles, setRoles] = useState<Role[]>([]);

  const [form, setForm] = useState<UserFormData>({
    name: "",
    email: "",
    password: "",
    roleIds: [],
    isActive: true,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const roleRef = useRef<HTMLSelectElement>(null);

  // GET ROLES
  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const res = await getRoles();
        setRoles(res.data);
      } catch (error) {
        console.error("Error al obtener roles", error);
      }
    };

    fetchRoles();
  }, []);

  // EDIT MODE
  useEffect(() => {
    if (initialData) {
      setForm({
        name: initialData.name,
        email: initialData.email,
        password: "",
        roleIds: initialData.roles?.map((r: any) => r.role.id) || [],
        isActive: initialData.isActive ?? true,
      });
    }
  }, [initialData]);

  // FOCUS AUTOMÁTICO EN ERROR
  useEffect(() => {
    if (!errors || Object.keys(errors).length === 0) return;

    if (errors.name) {
      nameRef.current?.focus();
      nameRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    if (errors.email) {
      emailRef.current?.focus();
      emailRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    if (errors.password) {
      passwordRef.current?.focus();
      passwordRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      return;
    }

    if (errors.roleIds) {
      roleRef.current?.focus();
      roleRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
  }, [errors]);

  // CHANGE INPUT
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setForm({
      ...form,
      [name]: value,
    });

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = Number(e.target.value);

    setForm({
      ...form,
      roleIds: value ? [value] : [],
    });

    setErrors((prev) => ({
      ...prev,
      roleIds: "",
    }));
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setForm({
      ...form,
      isActive: e.target.value === "true",
    });
  };

  // VALIDACIÓN FRONTEND
  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!form.name.trim()) {
      newErrors.name = "El nombre es obligatorio";
    }

    if (!form.email.trim()) {
      newErrors.email = "El correo es obligatorio";
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      newErrors.email = "El correo no es válido";
    }

    if (!initialData) {
      if (!form.password.trim()) {
        newErrors.password = "La contraseña es obligatoria";
      } else if (form.password.length < 8) {
        newErrors.password = "Debe tener al menos 8 caracteres";
      }
    }

    if (!form.roleIds.length) {
      newErrors.roleIds = "Debes seleccionar un rol";
    }

    return newErrors;
  };

  const isValid =
    form.name.trim() !== "" &&
    form.email.trim() !== "" &&
    form.roleIds.length > 0 &&
    (initialData || form.password.trim() !== "");

  return (
    <div>
      <h2 className="text-xl mb-4">
        {initialData ? "Editar Usuario" : "Nuevo Usuario"}
      </h2>

      {/* NAME */}
      <input
        ref={nameRef}
        name="name"
        value={form.name}
        onChange={handleChange}
        placeholder="Nombre"
        className={`w-full mb-1 p-2 bg-[#020617] border rounded ${
          errors.name ? "border-red-500" : "border-slate-700"
        }`}
      />
      {errors.name && (
        <p className="text-xs text-red-400 mb-2">{errors.name}</p>
      )}

      {/* EMAIL */}
      <input
        ref={emailRef}
        name="email"
        value={form.email}
        onChange={handleChange}
        placeholder="Email"
        className={`w-full mb-1 p-2 bg-[#020617] border rounded ${
          errors.email ? "border-red-500" : "border-slate-700"
        }`}
      />
      {errors.email && (
        <p className="text-xs text-red-400 mb-2">{errors.email}</p>
      )}

      {/* PASSWORD */}
      {!initialData && (
        <>
          <input
            ref={passwordRef}
            type="password"
            name="password"
            value={form.password}
            onChange={handleChange}
            placeholder="Contraseña"
            className={`w-full mb-1 p-2 bg-[#020617] border rounded ${
              errors.password ? "border-red-500" : "border-slate-700"
            }`}
          />
          {errors.password && (
            <p className="text-xs text-red-400 mb-2">{errors.password}</p>
          )}
        </>
      )}

      {/* ROLE */}
      <select
        ref={roleRef}
        value={form.roleIds[0] || ""}
        onChange={handleRoleChange}
        className={`w-full mb-1 p-2 bg-[#020617] border rounded ${
          errors.roleIds ? "border-red-500" : "border-slate-700"
        }`}
      >
        <option value="">Selecciona un rol</option>
        {roles.map((role) => (
          <option key={role.id} value={role.id}>
            {role.name}
          </option>
        ))}
      </select>
      {errors.roleIds && (
        <p className="text-xs text-red-400 mb-2">{errors.roleIds}</p>
      )}

      {/* STATUS */}
      {initialData && (
        <select
          value={form.isActive ? "true" : "false"}
          onChange={handleStatusChange}
          className="w-full mb-3 p-2 bg-[#020617] border border-slate-700 rounded"
        >
          <option value="true">Activo</option>
          <option value="false">Inactivo</option>
        </select>
      )}

      {/* ACTIONS */}
      <div className="flex justify-end gap-2">
        <button onClick={onCancel} className="px-3 py-1 bg-slate-600 rounded">
          Cancelar
        </button>

        <button
          onClick={() => {
            const validationErrors = validateForm();

            if (Object.keys(validationErrors).length > 0) {
              setErrors(validationErrors);
              return;
            }

            onSubmit(form, setErrors);
          }}
          disabled={loading || !isValid}
          className="bg-cyan-500 px-3 py-1 rounded disabled:opacity-50"
        >
          {loading ? "Guardando..." : "Guardar"}
        </button>
      </div>
    </div>
  );
}
