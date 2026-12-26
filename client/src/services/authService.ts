
import api from "./api";

import type {
  User,
  LoginInput,
  RegisterInput
} from "../types";

export const registerUser = async (
  data: RegisterInput
) => {
  const response = await api.post<{
    success: boolean;
    message: string;
    user: User;
  }>("/auth/register", data);

  return response.data;
};

export const loginUser = async (
  data: LoginInput
) => {
  const response = await api.post<{
    success: boolean;
    message: string;
    token: string;
    user: User;
  }>("/auth/login", data);

  return response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get<{
    success: boolean;
    user: User;
  }>("/auth/me");

  return response.data.user;
};
