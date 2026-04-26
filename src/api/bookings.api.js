import client from './client.js';

export const bookingsApi = {
  getAll:   (params)   => client.get('/bookings', { params }),
  getById:  (id)       => client.get(`/bookings/${id}`),
  create:   (data)     => client.post('/bookings', data),
  cancel:   (id, data) => client.patch(`/bookings/${id}/cancel`, data),
  confirm:  (id)       => client.patch(`/bookings/${id}/confirm`),
  complete: (id)       => client.patch(`/bookings/${id}/complete`),
};