import api from "./api";

export const getMyProfile = async () => {
  const response = await api.get("/users/me");
  return response.data;
};

export const getUserProfile = async (username) => {
  const response = await api.get(`/users/${username}`);
  return response.data;
};

export const updateProfile = async (data) => {
  const response = await api.put("/users/update-profile", data);
  return response.data;
};

export const searchUsers = async (query, config = {}) => {
  const response = await api.get("/users/search/users", {
    params: { query },
    ...config,
  });
  return response.data;
};

export const followUser = async (userId) => {
  const response = await api.put(`/users/follow/${userId}`);
  return response.data;
};

export const unfollowUser = async (userId) => {
  const response = await api.put(`/users/unfollow/${userId}`);
  return response.data;
};

export const uploadAvatar = async (file) => {
  const formData = new FormData();
  formData.append("avatar", file);

  const response = await api.put("/users/upload-avatar", formData);
  return response.data;
};

export const getUserActivity = async () => {
  const response = await api.get("/users/activity");
  return response.data;
};
