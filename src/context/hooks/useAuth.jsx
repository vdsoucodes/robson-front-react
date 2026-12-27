import { useState, useEffect, useCallback } from 'react';
import api, { setAuthToken } from '../../services/api';
import history from '../../history';

// Reads the payload of a JWT (it is not verified here, the API does that).
function parseToken(token) {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
        .join(''),
    );
    return JSON.parse(json);
  } catch (e) {
    return null;
  }
}

function readStoredToken() {
  try {
    return JSON.parse(localStorage.getItem('token'));
  } catch (e) {
    return null;
  }
}

const isExpired = (payload) => !payload || payload.exp < Date.now() / 1000;

const emptyLogin = {
  username: '',
  userId: '',
  name: '',
  role: '', // admin | guest
  loginSuccess: true,
  err: '',
};

export default function useAuth() {
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loginData, setLoginData] = useState(emptyLogin);

  const startSession = (token, payload) => {
    setAuthToken(token);
    setLoginData({
      ...emptyLogin,
      userId: payload.userId,
      username: payload.username,
      // The role in the token is only a first guess (old tokens have none); the API
      // decides, and /users/me says what it is now.
      role: payload.role || 'guest',
    });
    setAuthenticated(true);
    api
      .get('/users/me')
      .then(({ data }) => setLoginData((current) => ({
        ...current, name: data.name, role: data.role,
      })))
      .catch(() => {}); // a 401 ends the session through the interceptor below
  };

  const endSession = useCallback((redirectTo) => {
    localStorage.removeItem('token');
    setAuthToken(null);
    setAuthenticated(false);
    setLoginData(emptyLogin);
    history.push(redirectTo);
  }, []);

  // Restore the session saved in the browser, if it is still valid.
  useEffect(() => {
    const token = readStoredToken();
    if (token) {
      const payload = parseToken(token);
      if (isExpired(payload)) {
        endSession('/expired');
      } else {
        startSession(token, payload);
      }
    }
    setLoading(false);
  }, []);

  // When the API answers 401 to a logged-in user, the session has expired.
  useEffect(() => {
    const interceptor = api.interceptors.response.use(
      (response) => response,
      (error) => {
        const isLogin = error.config && /\/users\/login$/.test(error.config.url || '');
        if (error.response && error.response.status === 401 && !isLogin && readStoredToken()) {
          endSession('/expired');
        }
        return Promise.reject(error);
      },
    );
    return () => api.interceptors.response.eject(interceptor);
  }, [endSession]);

  const handleLogin = ({ username, password }) => {
    api
      .post('/users/login', { username, password })
      .then(({ data: { token } }) => {
        localStorage.setItem('token', JSON.stringify(token));
        startSession(token, parseToken(token));
        history.push('/');
      })
      .catch((err) => {
        setLoginData({ ...emptyLogin, loginSuccess: false, err });
        setAuthenticated(false);
      });
  };

  const handleLogout = (event) => {
    if (event && event.preventDefault) event.preventDefault();
    endSession('/login');
  };

  return {
    loading,
    authenticated,
    isAdmin: loginData.role === 'admin',
    loginData,
    handleLogin,
    handleLogout,
  };
}
