import client from './client.js';

export const authApi = {
  register:  (data)          => client.post('/auth/register', data),
  login:     (data)          => client.post('/auth/login', data),
  logout:    (refreshToken)  => client.post('/auth/logout', { refreshToken }),
  refresh:   (refreshToken)  => client.post('/auth/refresh', { refreshToken }),
  me:        ()              => client.get('/auth/me'),
};