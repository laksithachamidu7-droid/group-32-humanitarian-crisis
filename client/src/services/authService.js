import { apiRequest } from './api';

export function login(email, password) {
  return apiRequest('/Auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email,
      password,
    }),
  });
}

export function register(userData) {
  return apiRequest('/Auth/register', {
    method: 'POST',
    body: JSON.stringify(userData),
  });
}