import api from "./api";

export const logout = async () => {
  const response = await api.post("/auth/logout");
  return response.data;
};

export const sendVerificationEmail = async () => {
  const response = await api.post("/auth/send-verification-email");
  return response.data;
};

export const changePassword = async (currentPassword, newPassword) => {
  const response = await api.put("/auth/change-password", {
    currentPassword,
    newPassword,
  });
  return response.data;
};

export const deleteAccount = async (password) => {
  const response = await api.delete("/auth/account", {
    data: { password },
  });
  return response.data;
};

export const forgotPassword = async (email) => {
  const response = await api.post("/auth/forgot-password", { email });
  return response.data;
};

export const resetPassword = async (token, password) => {
  const response = await api.post(`/auth/reset-password/${token}`, {
    password,
  });
  return response.data;
};

