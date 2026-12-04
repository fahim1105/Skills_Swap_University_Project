import axiosClient from './axiosClient';

export const skillsApi = {
  getSkills: (params) => axiosClient.get('/skills', { params }),
  getSkillById: (id) => axiosClient.get(`/skills/${id}`),
  getMySkills: () => axiosClient.get('/skills/my'),
  getSuggestedMatches: () => axiosClient.get('/skills/suggested'),
  createSkill: (data) => axiosClient.post('/skills', data),
  updateSkill: (id, data) => axiosClient.put(`/skills/${id}`, data),
  deleteSkill: (id) => axiosClient.delete(`/skills/${id}`),
};
