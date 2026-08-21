import api from "./api";

export const getFeedPosts = async (page = 1, limit = 20) => {
  const response = await api.get("/posts/feed", { params: { page, limit } });
  return response.data;
};

export const getAllPosts = async (params = {}) => {
  const response = await api.get("/posts", {
    params,
  });

  return response.data;
};

export const getPostById = async (id) => {
  const response = await api.get(`/posts/${id}`);
  return response.data;
};

export const likePost = async (id) => {
  const response = await api.put(`/posts/${id}/like`);
  return response.data;
};

export const savePost = async (id) => {
  const response = await api.put(`/posts/${id}/save`);
  return response.data;
};

export const getSavedPosts = async () => {
  const response = await api.get("/posts/saved");
  return response.data;
};

export const getUserPosts = async (username) => {
  const response = await api.get(`/posts/user/${username}`);
  return response.data;
};

export const searchPosts = async (q) => {
  const response = await api.get("/posts/search", {
    params: { q },
  });
  return response.data;
};

export const getTrendingPosts = async () => {
  const response = await api.get("/posts/trending");
  return response.data;
};

export const updatePost = async (postId, postData) => {
  const response = await api.put(`/posts/${postId}`, postData);
  return response.data;
};

export const deletePost = async (postId) => {
  const response = await api.delete(`/posts/${postId}`);
  return response.data;
};
