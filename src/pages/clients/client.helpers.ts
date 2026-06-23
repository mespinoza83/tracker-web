import type { Client, SaveClientData } from "../../api/clients";
import type { ClientFormState } from "./client.types";

export const getClientName = (client: Client) => {
  if (client.type === "COMPANY") {
    return client.companyName || "Empresa sin nombre";
  }

  return (
    [client.firstName, client.lastName].filter(Boolean).join(" ") ||
    "Cliente sin nombre"
  );
};

export const optional = (value: string) => {
  const trimmed = value.trim();
  return trimmed === "" ? undefined : trimmed;
};

export const getClientFormFromClient = (client: Client): ClientFormState => ({
  code: client.code || "",
  type: client.type,
  firstName: client.firstName || "",
  lastName: client.lastName || "",
  companyName: client.companyName || "",
  documentType: client.documentType || "",
  documentNumber: client.documentNumber || "",
  email: client.email || "",
  phone: client.phone || "",
  secondaryPhone: client.secondaryPhone || "",
  country: client.country || "",
  city: client.city || "",
  address: client.address || "",
  notes: client.notes || "",
  hasPortalAccess: Boolean(client.userId),
  userId: client.userId ? String(client.userId) : "",
  isActive: client.isActive,
});

export const validateClientForm = (form: ClientFormState) => {
  const errors: Record<string, string> = {};

  if (form.type === "PERSON") {
    if (!form.firstName.trim()) errors.firstName = "El nombre es obligatorio";
    if (!form.lastName.trim()) errors.lastName = "El apellido es obligatorio";
  }

  if (form.type === "COMPANY" && !form.companyName.trim()) {
    errors.companyName = "El nombre de empresa es obligatorio";
  }

  if (form.email && !/\S+@\S+\.\S+/.test(form.email)) {
    errors.email = "El correo no es válido";
  }

  if (form.hasPortalAccess && !form.userId) {
    errors.userId = "Selecciona el usuario que tendrá acceso";
  }

  return errors;
};

export const buildClientPayload = (
  form: ClientFormState,
  isEditMode: boolean,
) => {
  const payload: SaveClientData = {
    type: form.type,
    code: optional(form.code),
    documentType: optional(form.documentType),
    documentNumber: optional(form.documentNumber),
    email: optional(form.email),
    phone: optional(form.phone),
    secondaryPhone: optional(form.secondaryPhone),
    country: optional(form.country),
    city: optional(form.city),
    address: optional(form.address),
    notes: optional(form.notes),
  };

  if (form.type === "PERSON") {
    payload.firstName = optional(form.firstName);
    payload.lastName = optional(form.lastName);
  } else {
    payload.companyName = optional(form.companyName);
  }

  if (form.hasPortalAccess && form.userId) {
    payload.userId = Number(form.userId);
  }

  if (isEditMode) {
    payload.isActive = form.isActive;
  }

  return payload;
};
