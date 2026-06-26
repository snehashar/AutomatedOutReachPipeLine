import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5001/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

export const pipelineApi = {
  start: (domain) => api.post('/pipeline/start', { domain }),
  status: (pipelineId) => api.get('/pipeline/status', { params: { pipelineId } }),
  summary: (pipelineId) => api.get('/pipeline/summary', { params: { pipelineId } }),
  send: (pipelineId) => api.post('/pipeline/send', { pipelineId })
};
