import api from "./api";

export const authService = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
  logout: () => api.post("/auth/logout"),
  refreshToken: (refreshToken) => api.post("/auth/refresh-token", { refreshToken }),
  getMe: () => api.get("/auth/me"),
  changePassword: (data) => api.patch("/auth/change-password", data),
};

export const videoService = {
  getAll: (params) => api.get("/videos", { params }),
  getById: (id) => api.get(`/videos/${id}`),
  upload: (formData) =>
    api.post("/videos", formData, { headers: { "Content-Type": "multipart/form-data" } }),
  update: (id, formData) =>
    api.patch(`/videos/${id}`, formData, { headers: { "Content-Type": "multipart/form-data" } }),
  delete: (id) => api.delete(`/videos/${id}`),
  togglePublish: (id) => api.patch(`/videos/${id}/toggle-publish`),
  getRecommendations: (id) => api.get(`/videos/${id}/recommendations`),
};

export const commentService = {
  getByVideo: (videoId, params) => api.get(`/comments/${videoId}`, { params }),
  add: (videoId, data) => api.post(`/comments/${videoId}`, data),
  update: (commentId, data) => api.patch(`/comments/${commentId}`, data),
  delete: (commentId) => api.delete(`/comments/${commentId}`),
};

export const likeService = {
  toggle: (videoId, type) => api.post(`/likes/video/${videoId}`, { type }),
  getLiked: () => api.get("/likes/videos"),
};

export const subscriptionService = {
  toggle: (channelId) => api.post(`/subscriptions/channel/${channelId}`),
  getSubscribers: (channelId) => api.get(`/subscriptions/channel/${channelId}/subscribers`),
  getSubscribed: () => api.get("/subscriptions/my"),
  check: (channelId) => api.get(`/subscriptions/check/${channelId}`),
};

export const playlistService = {
  create: (data) => api.post("/playlists", data),
  getByUser: (userId) => api.get(`/playlists/user/${userId}`),
  getById: (id) => api.get(`/playlists/${id}`),
  update: (id, data) => api.patch(`/playlists/${id}`, data),
  delete: (id) => api.delete(`/playlists/${id}`),
  addVideo: (playlistId, videoId) => api.patch(`/playlists/${playlistId}/add/${videoId}`),
  removeVideo: (playlistId, videoId) => api.patch(`/playlists/${playlistId}/remove/${videoId}`),
};

export const userService = {
  getChannel: (username) => api.get(`/users/channel/${username}`),
  updateProfile: (data) => api.patch("/users/profile", data),
  updateAvatar: (formData) =>
    api.patch("/users/avatar", formData, { headers: { "Content-Type": "multipart/form-data" } }),
  updateCover: (formData) =>
    api.patch("/users/cover-image", formData, { headers: { "Content-Type": "multipart/form-data" } }),
  getHistory: () => api.get("/users/history"),
  clearHistory: () => api.delete("/users/history"),
};

export const dashboardService = {
  getStats: () => api.get("/dashboard/stats"),
  getAnalytics: (period) => api.get("/dashboard/analytics", { params: { period } }),
  getVideos: (params) => api.get("/dashboard/videos", { params }),
};
