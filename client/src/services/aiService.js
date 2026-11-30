import { apiRequest } from './api';

const BASE = '/AIRecommendations';

export function generateRecommendation(requestId, token) {
  return apiRequest(`${BASE}/${requestId}/generate`, {
    method: 'POST',
    token
  });
}

export function getRecommendations(requestId, token) {
  return apiRequest(`${BASE}/${requestId}`, {
    method: 'GET',
    token
  });
}
