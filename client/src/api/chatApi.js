import axiosClient from './axiosClient';

export const chatApi = {
  getThreads: () => axiosClient.get('/messages/threads'),
  getMessages: (swapRequestId) => axiosClient.get(`/messages/${swapRequestId}`),
  sendMessage: (swapRequestId, text) => axiosClient.post(`/messages/${swapRequestId}`, { text }),
};
