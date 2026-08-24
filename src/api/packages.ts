import api from "./axios";
import type { CatalogItem, CatalogMeta } from "./catalogs";
import type { Client } from "./clients";
import type { ShippingMethod } from "./shippingMethods";

export interface PackageItem {
  id: number;
  code: string;
  barcode?: string | null;
  trackingNumber?: string | null;
  description: string;
  quantity: number;
  weight?: string | null;
  declaredValue?: string | null;
  shippingCost?: string | null;
  taxRate?: string | null;
  taxAmount?: string | null;
  totalAmount?: string | null;
  isPaid: boolean;
  paidAt?: string | null;
  currentLocation?: string | null;
  receivedAt?: string | null;
  estimatedDeliveryAt?: string | null;
  deliveredAt?: string | null;
  notes?: string | null;
  isActive: boolean;
  clientId: number;
  productStatusId: number;
  productTypeId: number;
  shippingMethodId?: number | null;
  client: Client;
  productStatus: CatalogItem;
  productType: CatalogItem;
  shippingMethod?: ShippingMethod | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface PackagesResponse {
  data: PackageItem[];
  meta: CatalogMeta;
}

export interface PackageQuery {
  page?: number;
  limit?: number;
  search?: string;
  clientId?: number;
  productStatusId?: number;
  productTypeId?: number;
  shippingMethodId?: number;
  isPaid?: boolean;
  isActive?: boolean;
}

export interface SavePackageData {
  code?: string;
  barcode?: string;
  trackingNumber?: string;
  description?: string;
  quantity?: number;
  weight?: number;
  declaredValue?: number;
  currentLocation?: string;
  receivedAt?: string;
  estimatedDeliveryAt?: string;
  deliveredAt?: string;
  notes?: string;
  clientId?: number;
  productStatusId?: number;
  productTypeId?: number;
  shippingMethodId?: number;
  isPaid?: boolean;
  isActive?: boolean;
}

export const getPackages = async (query: PackageQuery = {}) => {
  return await api.get<PackagesResponse>("/packages", {
    params: query,
  });
};

export const getMyPackages = async (query: PackageQuery = {}) => {
  return await api.get<PackagesResponse>("/packages/my", {
    params: query,
  });
};

export const createPackage = async (data: SavePackageData) => {
  return await api.post<PackageItem>("/packages", data);
};

export const updatePackage = async (id: number, data: SavePackageData) => {
  return await api.put<PackageItem>(`/packages/${id}`, data);
};

export const payPackage = async (id: number) => {
  return await api.post<PackageItem>(`/packages/${id}/pay`, {});
};

export const getPackageInvoice = async (id: number) => {
  return await api.get<Blob>(`/packages/${id}/invoice`, {
    responseType: "blob",
  });
};

export const getMyPackageInvoice = async (id: number) => {
  return await api.get<Blob>(`/packages/my/${id}/invoice`, {
    responseType: "blob",
  });
};

export const deletePackage = async (id: number) => {
  return await api.delete<{ success: boolean }>(`/packages/${id}`);
};
