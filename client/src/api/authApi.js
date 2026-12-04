import axiosClient from './axiosClient';

export const authApi = {
  syncUser: (userData, idToken) =>
    axiosClient.post('/auth/sync', userData, idToken ? {
      headers: { Authorization: `Bearer ${idToken}` },
    } : undefined),
  getMe: () => axiosClient.get('/auth/me'),
};
