import { apiRequest } from './api';

const BASE = '/AssistanceRequests';

export function createRequest(requestData, token) {
  return apiRequest(BASE, {
    method: 'POST',
    token,
    body: JSON.stringify(requestData)
  });
}

export function getMyRequests(token) {
  return apiRequest(`${BASE}/my-requests`, {
    method: 'GET',
    token
  });
}

export function getAllRequests(token) {
  return apiRequest(`${BASE}/all`, {
    method: 'GET',
    token
  });
}

export function updateRequestStatus(id, status, token) {
  return apiRequest(`${BASE}/${id}/status`, {
    method: 'PUT',
    token,
    body: JSON.stringify({ status })
  });
}

export function normalizeRequest(request) {
  return {
    ...request,
    id: request.requestId,
    citizenName: request.userName,
    aidType: request.helpType,
    urgency: request.urgency?.toLowerCase(),
    status: request.status?.toLowerCase(),
    submittedAt: request.createdAt,
    landmark: request.location
  };
}