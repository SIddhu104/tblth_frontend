import api from "./api";

export const authService = {
  signup: (data) => api.post("/auth/signup", data),
  login: (data) => api.post("/auth/login", data),
  logout: () => api.post("/auth/logout"),
  refresh: () => api.post("/auth/refresh"),
  getMe: () => api.get("/auth/me"),
  verifyEmail: (data) => api.post("/auth/verify-email", data),
  resendVerification: (email) =>
    api.post("/auth/resend-verification", { email }),
  forgotPassword: (email) => api.post("/auth/forgot-password", { email }),
  resetPassword: (data) => api.post("/auth/reset-password", data),
};

export const lectureService = {
  getAll: (params) => api.get("/lectures", { params }),
  getById: (id) => api.get(`/lectures/${id}`),
  getPlaybackUrl: (id) => api.get(`/lectures/${id}/playback`),
  saveProgress: (id, data) => api.post(`/lectures/${id}/progress`, data),
  getComments: (id, params) => api.get(`/lectures/${id}/comments`, { params }),
  addComment: (id, data) => api.post(`/lectures/${id}/comments`, data),
};

export const commentService = {
  update: (id, content) => api.patch(`/comments/${id}`, { content }),
  delete: (id) => api.delete(`/comments/${id}`),
  report: (id, reason) => api.post(`/comments/${id}/report`, { reason }),
};

export const subscriptionService = {
  getPlans: () => api.get("/subscriptions/plans"),
  getMySubscription: () => api.get("/subscriptions/me"),
  createOrder: (planId, idempotencyKey = crypto.randomUUID().replace(/-/g, "")) =>
    api.post("/payments/create-order", { planId }, { headers: { "Idempotency-Key": idempotencyKey } }),
  verifyPayment: (data) => api.post("/payments/verify", data),
};

export const contactService = {
  submit: (data) => api.post("/contact", data),
};

export const notificationService = {
  getAll: () => api.get("/notifications"),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
};

export const adminService = {
  getDashboard: () => api.get("/admin/dashboard"),
  getUsers: (params) => api.get("/admin/users", { params }),
  updateUser: (id, data) => api.patch(`/admin/users/${id}`, data),
  getLectures: (params) => api.get("/admin/lectures", { params }),
  createLecture: (data) => api.post("/admin/lectures", data),
  updateLecture: (id, data) => api.patch(`/admin/lectures/${id}`, data),
  deleteLecture: (id) => api.delete(`/admin/lectures/${id}`),
  uploadVideo: (formData, onProgress) =>
    api.post("/admin/lectures/upload/video", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (e) =>
        onProgress && onProgress(Math.round((e.loaded * 100) / e.total)),
    }),
  uploadThumbnail: (formData) =>
    api.post("/admin/lectures/upload/thumbnail", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  getCategories: () => api.get("/admin/categories"),
  createCategory: (data) => api.post("/admin/categories", data),
  getSubscriptions: (params) => api.get("/admin/subscriptions", { params }),
  grantSubscription: (data) => api.post("/admin/subscriptions/grant", data),
  getContactMessages: (params) =>
    api.get("/admin/contact-messages", { params }),
  updateContactMessage: (id, data) =>
    api.patch(`/admin/contact-messages/${id}`, data),
  getReportedComments: () => api.get("/admin/comments/reported"),
  moderateComment: (id, action) =>
    api.patch(`/admin/comments/${id}/moderate`, { action }),
  createNotification: (data) => api.post("/admin/notifications", data),
  getAuditLogs: (params) => api.get("/admin/audit-logs", { params }),
};
