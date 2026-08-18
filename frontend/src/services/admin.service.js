import api from "./api";

export const getDashboardStats = async () => {
  const response = await api.get("/admin/dashboard");
  return response.data;
};

export const getAdminUsers = async (params = {}) => {
  const response = await api.get("/admin/users", {
    params,
  });
  return response.data;
};

export const getAdminPosts = async (params = {}) => {
  const response = await api.get("/admin/posts", {
    params,
  });
  return response.data;
};

export const deleteAdminPost = async (postId) => {
  const response = await api.delete(`/admin/posts/${postId}`);
  return response.data;
};

export const toggleBanUser = async (userId) => {
  const response = await api.patch(`/admin/users/${userId}/ban`);
  return response.data;
};

export const togglePinPost = async (postId) => {
  const response = await api.patch(`/admin/posts/${postId}/toggle-pin`);
  return response.data;
};

export const toggleVerifyPost = async (postId) => {
  const response = await api.patch(`/admin/posts/${postId}/toggle-verify`);
  return response.data;
};
