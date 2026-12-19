import axios from 'axios';

const BASE_URL = import.meta.env.REACT_APP_BASE_URL;

const api = axios.create({
  baseURL: BASE_URL,
});

export function setAuthToken(token) {
  if (token) {
    api.defaults.headers.common.Authorization = `Bearer ${token}`;
  } else {
    delete api.defaults.headers.common.Authorization;
  }
}

// A readable message for an axios error, preferring the one sent by the API.
export function errorMessage(err) {
  if (!err) return '';
  if (typeof err === 'string') return err;
  const apiMessage = err.response && err.response.data && err.response.data.message;
  if (apiMessage) return apiMessage;
  if (err.response) return `Request failed (${err.response.status})`;
  if (err.request) return 'Could not reach the server. Try again later.';
  return err.message || String(err);
}

export default api;
