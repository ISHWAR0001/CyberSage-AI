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

// Change Password
export const changePassword = async (
  currentPassword,
  newPassword,
  confirmPassword,
) => {
  const response = await api.put("/auth/change-password", {
    currentPassword,
    newPassword,
    confirmPassword,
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

export const completeGoogleRegistration = async (data) => {
  const response = await api.post(
    "/auth/complete-google-registration",
    data,
  );

  return response.data;
};

export const getMyDevices = async () => {
  const response = await api.get("/auth/my-devices");
  return response.data;
};

export const getProfile = async () => {
  const response = await api.get("/auth/profile");
  return response.data;
};

export const updateProfile = async (data) => {
  const response = await api.put("/auth/update-profile", data);
  return response.data;
};

export const logoutAllDevices = async (confirmation) => {
  const response = await api.post("/auth/logout-all", confirmation, {
    timeout: 20000,
  });

  return response.data;
};

export const logoutDevice = async (deviceId, confirmation) => {
  const response = await api.delete(`/auth/device/${deviceId}`, {
    data: confirmation,
    timeout: 20000,
  });

  return response.data;
};

export const requestEmailChange = async (email) => {
  const response = await api.post("/auth/request-email-change", { email });
  return response.data;
};

export const verifyEmailChange = async (token) => {
  const response = await api.get(`/auth/verify-email-change/${token}`);

  return response.data;
};

// Get notification preferences
export const getNotificationPreferences = async () => {
  const response = await api.get("/settings/notifications");
  return response.data;
};

// Update notification preferences
export const updateNotificationPreferences = async (preferences) => {
  const response = await api.put("/settings/notifications", preferences);
  return response.data;
};

// Get current 2FA status
export const getTwoFactorStatus = async () => {
  const response = await api.get("/auth/2fa/status");
  return response.data;
};

// Generate 2FA QR Code
export const setupTwoFactor = async () => {
  const response = await api.post("/auth/2fa/setup");
  return response.data;
};

// Verify OTP and enable 2FA
export const verifyTwoFactorSetup = async (token) => {
  const response = await api.post("/auth/2fa/verify-setup", {
    token,
  });
  return response.data;
};

// Disable 2FA
export const disableTwoFactor = async (password, token) => {
  const response = await api.post("/auth/2fa/disable", {
    password,
    token,
  });
  return response.data;
};

// Verify authenticator OTP during login
export const verifyTwoFactorLogin = async (challengeToken, token) => {
  const response = await api.post("/auth/2fa/verify-login", {
    challengeToken,
    token,
  });

  return response.data;
};

// Check login approval status
export const getLoginApprovalStatus = async (approvalToken) => {
  const response = await api.post("/trusted-devices/approval-status", {
    token: approvalToken,
  });

  return response.data;
};

// Complete login after email approval
export const completeApprovedLogin = async (approvalToken) => {
  const response = await api.post("/trusted-devices/complete-login", {
    approvalToken,
  });

  return response.data;
};

// Approve or reject a login request from the email link
export const respondToLoginApproval = async (
  token,
  action,
  rememberDevice = false,
) => {
  const response = await api.post(
    `/trusted-devices/${action}/${token}`,
    action === "approve" ? { rememberDevice } : {},
  );

  return response.data;
};

// Get all trusted devices
export const getTrustedDevices = async () => {
  const response = await api.get("/trusted-devices");
  return response.data;
};

// Revoke a trusted device
export const revokeTrustedDevice = async (deviceId) => {
  const response = await api.delete(`/trusted-devices/${deviceId}`);
  return response.data;
};
