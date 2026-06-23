import api from "./axios";

export type ClientType = "PERSON" | "COMPANY";

export interface LinkedUser {
  id: number;
  name?: string;
  email: string;
  isActive?: boolean;
}

export interface Client {
  id: number;
  code: string;
  type: ClientType;
  firstName?: string | null;
  lastName?: string | null;
  companyName?: string | null;
  documentType?: string | null;
  documentNumber?: string | null;
  email?: string | null;
  phone?: string | null;
  secondaryPhone?: string | null;
  country?: string | null;
  city?: string | null;
  address?: string | null;
  notes?: string | null;
  isActive: boolean;
  userId?: number | null;
  user?: LinkedUser | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface ClientMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ClientsResponse {
  data: Client[];
  meta: ClientMeta;
}

export interface ClientQuery {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
}

export interface SaveClientData {
  code?: string;
  type: ClientType;
  firstName?: string;
  lastName?: string;
  companyName?: string;
  documentType?: string;
  documentNumber?: string;
  email?: string;
  phone?: string;
  secondaryPhone?: string;
  country?: string;
  city?: string;
  address?: string;
  notes?: string;
  userId?: number;
  isActive?: boolean;
}

export const getClients = async (query: ClientQuery = {}) => {
  return await api.get<ClientsResponse>("/clients", {
    params: query,
  });
};

export const createClient = async (data: SaveClientData) => {
  return await api.post<Client>("/clients", data);
};

export const updateClient = async (id: number, data: SaveClientData) => {
  return await api.put<Client>(`/clients/${id}`, data);
};

export const deleteClient = async (id: number) => {
  return await api.delete<{ success: boolean }>(`/clients/${id}`);
};
