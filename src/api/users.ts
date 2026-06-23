import api from "./axios";

// GET USERS
export const getUsers = async (page = 1, limit = 10) => {
  return await api.get(`/users?page=${page}&limit=${limit}`);
};

// CREATE USER
export const createUser = async (data: {
  name: string;
  email: string;
  password: string;
  roleIds: number[];
}) => {
  return await api.post("/users", data);
};

// UPDATE USER (CORREGIDO)
export const updateUser = async (
  id: number,
  data: {
    name: string;
    email: string;
    password?: string;
    roleIds: number[];
    isActive: boolean;
  },
) => {
  return await api.put(`/users/${id}`, data);
};

// DELETE USER
export const deleteUser = async (id: number) => {
  return await api.delete(`/users/${id}`);
};
