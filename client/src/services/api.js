const API_BASE_URL = '/api';

export async function apiRequest(endpoint, options = {}) {
  const {
    token,
    headers: customHeaders,
    ...requestOptions
  } = options;

  const headers = {
    'Content-Type': 'application/json',
    ...customHeaders
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...requestOptions,
      headers
    });
  } catch {
    throw new Error('Unable to connect to the server.');
  }

  const contentType =
    response.headers.get('content-type') || '';

  const isJson =
    contentType.includes('application/json') ||
    contentType.includes('+json');

  const data = isJson
    ? await response.json()
    : null;

  if (!response.ok) {
    const validationErrors = data?.errors
      ? Object.values(data.errors).flat().join(' ')
      : null;

    const error = new Error(
      validationErrors ||
      data?.message ||
      data?.title ||
      `Request failed (${response.status}).`
    );

    error.status = response.status;

    throw error;
  }

  return data;
}