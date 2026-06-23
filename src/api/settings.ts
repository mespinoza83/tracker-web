import api from "./axios";

export interface SystemSettings {
  id: number;
  companyName: string;
  taxRate: string;
  currency: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
}

export interface UpdateSettingsData {
  companyName?: string;
  taxRate?: number;
  currency?: string;
  email?: string;
  phone?: string;
  address?: string;
}

export const getSettings = async () => {
  return await api.get<SystemSettings>("/settings");
};

export const updateSettings = async (data: UpdateSettingsData) => {
  return await api.put<SystemSettings>("/settings", data);
};
