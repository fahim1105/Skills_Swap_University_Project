import axiosClient from './axiosClient';

export const requestsApi = {
  createSwapRequest: (data) => axiosClient.post('/requests', data),
  getMyRequests: (type) => axiosClient.get('/requests', { params: { type } }),
  updateRequestStatus: (id, status) => axiosClient.put(`/requests/${id}/status`, { status }),
};
