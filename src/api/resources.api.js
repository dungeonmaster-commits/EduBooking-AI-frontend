import client from './client.js';

export const resourcesApi = {
  getAll:          (params) => client.get('/resources', { params }),
  getById:         (id)     => client.get(`/resources/${id}`),
  create:          (data)   => client.post('/resources', data),
  update:          (id, data) => client.put(`/resources/${id}`, data),
  delete:          (id)     => client.delete(`/resources/${id}`),
  rate:            (id, data) => client.post(`/resources/${id}/rate`, data),
  searchExternal:  (params) => client.get('/resources/external/search', { params }),
  importExternal:  (data)   => client.post('/resources/external/import', data),
};