import axios from "axios";
import useAuthStore from "../features/auth/authStore";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api/v1";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().accessToken;

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;
    const url = String(originalRequest?.url || "");
    const status = error.response?.status;

    const skipRefresh =
      url.includes("/auth/login") ||
      url.includes("/auth/register") ||
      url.includes("/auth/google-login") ||
      url.includes("/auth/refresh-token") ||
      url.includes("/auth/logout") ||
      url.includes("/auth/logout-all") ||
      url.includes("/auth/device/");

    const isPasswordChangeRequest = url.includes("/auth/change-password");
    const passwordChangePending =
      sessionStorage.getItem("passwordChangePending") === "true";

    if (
      status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !skipRefresh &&
      !isPasswordChangeRequest &&
      !passwordChangePending
    ) {
      originalRequest._retry = true;

      try {
        const refreshResponse = await axios.post(
          `${API_BASE_URL}/auth/refresh-token`,
          {},
          { withCredentials: true },
        );

        const { accessToken, refreshToken, user } = refreshResponse.data;

        const currentUser = useAuthStore.getState().user;

        useAuthStore.getState().setAuth({
          user: {
            ...user,
            loginMethod:
              currentUser?.loginMethod || user?.loginMethod || "password",
          },
          accessToken,
          refreshToken,
        });

        originalRequest.headers = originalRequest.headers || {};

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;

        return api(originalRequest);
      } catch (refreshError) {
        useAuthStore.persist.clearStorage();
        useAuthStore.getState().logout();

        sessionStorage.clear();
        localStorage.removeItem("sessionExpired");
        window.location.replace("/");

        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  },
);

export default api;
