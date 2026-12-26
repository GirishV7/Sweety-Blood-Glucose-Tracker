
import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api",

  headers: {
    "Content-Type": "application/json"
  },

  timeout: 10000
});

// Attach JWT to outgoing requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("sweety_token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Handle expired or invalid sessions
api.interceptors.response.use(
  (response) => response,

  (error) => {
    const url = error.config?.url || "";

    const isAuthRequest =
      url.includes("/auth/login") ||
      url.includes("/auth/register");

    if (
      error.response?.status === 401 &&
      !isAuthRequest
    ) {
      localStorage.removeItem("sweety_token");

      window.dispatchEvent(
        new Event("sweety:unauthorized")
      );
    }

    return Promise.reject(error);
  }
);

export const getErrorMessage = (
  error: unknown
): string => {
  if (axios.isAxiosError(error)) {
    return (
      error.response?.data?.message ||
      "Unable to connect to the server. Please try again."
    );
  }

  return "Something went wrong. Please try again.";
};

export default api;
