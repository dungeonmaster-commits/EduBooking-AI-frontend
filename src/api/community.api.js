import client from './client.js';

export const communityApi = {
  getPosts:      (params)       => client.get('/community/posts', { params }),
  getPostById:   (id)           => client.get(`/community/posts/${id}`),
  getMyPosts:    (params)       => client.get('/community/posts/my', { params }),
  createPost:    (data)         => client.post('/community/posts', data),
  updatePost:    (id, data)     => client.put(`/community/posts/${id}`, data),
  deletePost:    (id)           => client.delete(`/community/posts/${id}`),
  likePost:      (id)           => client.post(`/community/posts/${id}/like`),
  addComment:    (id, data)     => client.post(`/community/posts/${id}/comments`, data),
  updateComment: (id, cid, data) => client.put(`/community/posts/${id}/comments/${cid}`, data),
  deleteComment: (id, cid)      => client.delete(`/community/posts/${id}/comments/${cid}`),
  likeComment:   (id, cid)      => client.post(`/community/posts/${id}/comments/${cid}/like`),
};