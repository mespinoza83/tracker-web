import api from "./axios";

export type CatalogKind = "product-types" | "product-statuses";

export interface CatalogItem {
  id: number;
  name: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CatalogMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface CatalogResponse {
  data: CatalogItem[];
  meta: CatalogMeta;
}

export interface CatalogQuery {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
}

export interface CreateCatalogItemData {
  name: string;
}

export interface UpdateCatalogItemData {
  name?: string;
  isActive?: boolean;
}

const getCatalogPath = (kind: CatalogKind) => `/catalogs/${kind}`;

export const getCatalogItems = async (
  kind: CatalogKind,
  query: CatalogQuery = {},
) => {
  return await api.get<CatalogResponse>(getCatalogPath(kind), {
    params: query,
  });
};

export const createCatalogItem = async (
  kind: CatalogKind,
  data: CreateCatalogItemData,
) => {
  return await api.post<CatalogItem>(getCatalogPath(kind), data);
};

export const updateCatalogItem = async (
  kind: CatalogKind,
  id: number,
  data: UpdateCatalogItemData,
) => {
  return await api.put<CatalogItem>(`${getCatalogPath(kind)}/${id}`, data);
};

export const deleteCatalogItem = async (kind: CatalogKind, id: number) => {
  return await api.delete<{ success: boolean }>(`${getCatalogPath(kind)}/${id}`);
};
