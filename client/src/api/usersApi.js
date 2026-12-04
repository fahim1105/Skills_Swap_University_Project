import axiosClient from './axiosClient';

export const usersApi = {
  getUserProfile: (id) => axiosClient.get(`/users/${id}`),
  updateProfile: (data) => axiosClient.put('/users/profile', data),
};
