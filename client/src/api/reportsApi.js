import axiosClient from './axiosClient';

export const reportsApi = {
  createReport: (data) => axiosClient.post('/reports', data),
  getReports: (status) => axiosClient.get('/reports', { params: { status } }),
  actionReport: (id, data) => axiosClient.put(`/reports/${id}/action`, data),
};
