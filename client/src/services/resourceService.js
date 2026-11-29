import { apiRequest } from './api';

const BASE = '/Resources';

export function getResources(token) {
  return apiRequest(BASE, {
    method: 'GET',
    token
  });
}

export function getResource(id, token) {
  return apiRequest(`${BASE}/${id}`, {
    method: 'GET',
    token
  });
}

export function createResource(data, token) {
  return apiRequest(BASE, {
    method: 'POST',
    token,
    body: JSON.stringify(data)
  });
}

export function updateResource(id, data, token) {
  return apiRequest(`${BASE}/${id}`, {
    method: 'PUT',
    token,
    body: JSON.stringify(data)
  });
}

export function deleteResource(id, token) {
  return apiRequest(`${BASE}/${id}`, {
    method: 'DELETE',
    token
  });
}