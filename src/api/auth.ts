import api from "./axios";

export const loginRequest = async (data: {
  email: string;
  password: string;
}) => {
  return await api.post("/auth/login", data);
};
