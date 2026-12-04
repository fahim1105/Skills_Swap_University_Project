import axiosClient from './axiosClient';

export const slotsApi = {
  getMySlots: () => axiosClient.get('/slots/my'),
  createSlot: (data) => axiosClient.post('/slots', data),
  deleteSlot: (id) => axiosClient.delete(`/slots/${id}`),
};
