import client from './client.js';

export const progressApi = {
    getAll:        (params)       => client.get('/progress', { params }),
    getStats:      ()             => client.get('/progress/stats'),
    getByResource: (resourceId)   => client.get(`/progress/${resourceId}`),
    start:         (data)         => client.post('/progress', data),
    update:        (resourceId, data) => client.patch(`/progress/${resourceId}`, data),
    complete:      (resourceId)   => client.patch(`/progress/${resourceId}/complete`),
    stop:          (resourceId)   => client.delete(`/progress/${resourceId}`),
  };