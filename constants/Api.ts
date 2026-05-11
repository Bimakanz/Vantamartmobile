const BASE_URL = 'http://172.16.0.91:8000';

export const API_URL = `${BASE_URL}/api`;

export const API_ENDPOINTS = {
  login: `${API_URL}/login`,
  register: `${API_URL}/register`,
  products: `${API_URL}/products`,
  checkout: `${API_URL}/checkout`,
  history: `${API_URL}/history`,
};
