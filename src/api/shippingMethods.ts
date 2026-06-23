import api from "./axios";

export interface ShippingMethod {
  id: number;
  code: string;
  name: string;
  pricePerPound: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ShippingMethodMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ShippingMethodsResponse {
  data: ShippingMethod[];
  meta: ShippingMethodMeta;
}

export interface ShippingMethodQuery {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
}

export interface SaveShippingMethodData {
  code?: string;
  name?: string;
  pricePerPound?: number;
  isActive?: boolean;
}

export const getShippingMethods = async (
  query: ShippingMethodQuery = {},
) => {
  return await api.get<ShippingMethodsResponse>("/catalogs/shipping-methods", {
    params: query,
  });
};

export const createShippingMethod = async (data: SaveShippingMethodData) => {
  return await api.post<ShippingMethod>("/catalogs/shipping-methods", data);
};

export const updateShippingMethod = async (
  id: number,
  data: SaveShippingMethodData,
) => {
  return await api.put<ShippingMethod>(`/catalogs/shipping-methods/${id}`, data);
};

export const deleteShippingMethod = async (id: number) => {
  return await api.delete<{ success: boolean }>(
    `/catalogs/shipping-methods/${id}`,
  );
};
