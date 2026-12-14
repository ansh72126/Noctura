import axios from 'axios';
import.meta.env;

const API_BASE = `${import.meta.env.VITE_API_BASE}${import.meta.env.VITE_API_PATH}`;

export const fetchPostComments = async (postId) => {
  const res = await axios.get(`${API_BASE}/posts/${postId}/comments`);
  return res.data;
};

export const createComment = async (postId, commentData) => {
  const res = await axios.post(`${API_BASE}/posts/${postId}/comments`, commentData);
  return res.data;
};

export const deleteComment = async (postId, commentId) => {
  await axios.delete(`${API_BASE}/posts/${postId}/comments/${commentId}`);
  return { message: 'Comment deleted' };
};