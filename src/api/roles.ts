import api from "./axios";

export interface Role {
  id: number;
  name: string;
  usersCount?: number;
  permissions?: any[];
}

export interface CreateRoleData {
  name: string;
}

export const getRoles = async () => {
  return await api.get("/roles");
};

export const createRole = async (data: CreateRoleData) => {
  return await api.post("/roles", data);
};

export const updateRole = async (id: number, data: CreateRoleData) => {
  return await api.put(`/roles/${id}`, data);
};

export const deleteRole = async (id: number) => {
  return await api.delete(`/roles/${id}`);
};
