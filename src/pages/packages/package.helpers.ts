import type { Client } from "../../api/clients";
import type { PackageItem, SavePackageData } from "../../api/packages";

export interface PackageFormState {
  code: string;
  barcode: string;
  trackingNumber: string;
  description: string;
  quantity: string;
  weight: string;
  declaredValue: string;
  shippingMethodId: string;
  isPaid: boolean;
  currentLocation: string;
  receivedAt: string;
  estimatedDeliveryAt: string;
  deliveredAt: string;
  notes: string;
  clientId: string;
  productStatusId: string;
  productTypeId: string;
  isActive: boolean;
}

export const emptyPackageForm: PackageFormState = {
  code: "",
  barcode: "",
  trackingNumber: "",
  description: "",
  quantity: "1",
  weight: "",
  declaredValue: "",
  shippingMethodId: "",
  isPaid: false,
  currentLocation: "",
  receivedAt: "",
  estimatedDeliveryAt: "",
  deliveredAt: "",
  notes: "",
  clientId: "",
  productStatusId: "",
  productTypeId: "",
  isActive: true,
};

export const getClientName = (client?: Client | null) => {
  if (!client) return "-";
  if (client.type === "COMPANY") return client.companyName || client.code;

  return (
    [client.firstName, client.lastName].filter(Boolean).join(" ") ||
    client.code
  );
};

export const toDateInput = (value?: string | null) => {
  if (!value) return "";
  return value.slice(0, 10);
};

const optionalString = (value: string) => {
  const trimmed = value.trim();
  return trimmed ? trimmed : undefined;
};

const optionalNumber = (value: string) => {
  if (!value.trim()) return undefined;
  return Number(value);
};

const optionalDate = (value: string) => {
  return value ? value : undefined;
};

export const getPackageForm = (item: PackageItem): PackageFormState => ({
  code: item.code || "",
  barcode: item.barcode || "",
  trackingNumber: item.trackingNumber || "",
  description: item.description || "",
  quantity: String(item.quantity || 1),
  weight: item.weight ? String(item.weight) : "",
  declaredValue: item.declaredValue ? String(item.declaredValue) : "",
  shippingMethodId: item.shippingMethodId ? String(item.shippingMethodId) : "",
  isPaid: item.isPaid ?? false,
  currentLocation: item.currentLocation || "",
  receivedAt: toDateInput(item.receivedAt),
  estimatedDeliveryAt: toDateInput(item.estimatedDeliveryAt),
  deliveredAt: toDateInput(item.deliveredAt),
  notes: item.notes || "",
  clientId: String(item.clientId),
  productStatusId: String(item.productStatusId),
  productTypeId: String(item.productTypeId),
  isActive: item.isActive,
});

export const validatePackageForm = (form: PackageFormState) => {
  const errors: Record<string, string> = {};

  if (!form.description.trim()) errors.description = "La descripción es obligatoria";
  if (!form.clientId) errors.clientId = "Selecciona un cliente";
  if (!form.productStatusId) errors.productStatusId = "Selecciona un estado";
  if (!form.productTypeId) errors.productTypeId = "Selecciona un tipo";
  if (!form.shippingMethodId) errors.shippingMethodId = "Selecciona un método de envío";
  if (!form.weight || Number(form.weight) <= 0) {
    errors.weight = "Las libras deben ser mayores a 0";
  }
  if (!form.quantity || Number(form.quantity) <= 0) {
    errors.quantity = "La cantidad debe ser mayor a 0";
  }

  return errors;
};

export const buildPackagePayload = (
  form: PackageFormState,
  isEditMode: boolean,
) => {
  const payload: SavePackageData = {
    code: optionalString(form.code),
    barcode: optionalString(form.barcode),
    trackingNumber: optionalString(form.trackingNumber),
    description: form.description.trim(),
    quantity: Number(form.quantity),
    weight: optionalNumber(form.weight),
    declaredValue: optionalNumber(form.declaredValue),
    currentLocation: optionalString(form.currentLocation),
    receivedAt: optionalDate(form.receivedAt),
    estimatedDeliveryAt: optionalDate(form.estimatedDeliveryAt),
    deliveredAt: optionalDate(form.deliveredAt),
    notes: optionalString(form.notes),
    clientId: Number(form.clientId),
    productStatusId: Number(form.productStatusId),
    productTypeId: Number(form.productTypeId),
    shippingMethodId: Number(form.shippingMethodId),
  };

  if (isEditMode) payload.isActive = form.isActive;
  payload.isPaid = form.isPaid;

  return payload;
};
