import axiosClient from './axiosClient';

export const adminApi = {
  getAdminStats: () => axiosClient.get('/admin/stats'),
  getAdminUsers: (params) => axiosClient.get('/admin/users', { params }),
  toggleBanUser: (id) => axiosClient.put(`/admin/users/${id}/ban`),
  deleteUser: (id) => axiosClient.delete(`/admin/users/${id}`),
  getAdminSkills: (params) => axiosClient.get('/admin/skills', { params }),
  toggleRemoveSkill: (id) => axiosClient.put(`/admin/skills/${id}/toggle-remove`),
};
