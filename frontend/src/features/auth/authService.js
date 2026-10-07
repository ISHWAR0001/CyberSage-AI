import api from "../../api/axios";

export const loginUser = async (data) => {
  const response = await api.post("/auth/login", data);
  return response.data;
};

export const registerUser = async (data) => {
  const response = await api.post("/auth/register", data);
  return response.data;
};

export const logoutUser = async () => {
  const response = await api.post("/auth/logout");
  return response.data;
};

export const forgotPassword = async (email) => {
  const response = await api.post("/auth/forgot-password", {
    email,
  });
  return response.data;
};

export const resetPassword = async (token, data) => {
  const response = await api.post(`/auth/reset-password/${token}`, data);
  return response.data;
};

export const verifyEmail = async (token) => {
  const response = await api.get(`/auth/verify-email/${token}`);
  return response.data;
};

export const googleLogin = async (credential, socketId) => {
  const response = await api.post("/auth/google-login", {
    credential,
    socketId,
  });

  return response.data;
};

// Additional functions for device management

export const getMyDevices = async () => {
  const response = await api.get("/auth/my-devices");

  return response.data;
};

export const logoutDevice = async (deviceId) => {
  const response = await api.delete(`/auth/device/${deviceId}`);

  return response.data;
};
