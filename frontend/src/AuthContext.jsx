import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(localStorage.getItem('isLoggedIn') === 'true');
  const [username, setUsername] = useState(localStorage.getItem('username') || '');
  const [token, setToken] = useState(localStorage.getItem('token') || '');

  useEffect(() => {
    localStorage.setItem('isLoggedIn', isLoggedIn.toString());
    localStorage.setItem('username', username);
    localStorage.setItem('token', token);

  }, [isLoggedIn, username, token]);

  useEffect(() => {
    const onTokenRefreshed = (event) => setToken(event.detail);
    const onExpired = () => {
      setIsLoggedIn(false);
      setUsername('');
      setToken('');
    };
    window.addEventListener('auth:token-refreshed', onTokenRefreshed);
    window.addEventListener('auth:expired', onExpired);

    if (isLoggedIn) {
      axios.post('http://localhost:5000/refresh', {}, { withCredentials: true })
        .then((response) => setToken(response.data.token))
        .catch(onExpired);
    }
    return () => {
      window.removeEventListener('auth:token-refreshed', onTokenRefreshed);
      window.removeEventListener('auth:expired', onExpired);
    };
  }, [isLoggedIn]);

  const login = ( name, token ) => {
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('username', name);
    localStorage.setItem('token', token);
    setIsLoggedIn(true);
    setUsername(name);
    setToken(token);
  };

  const logout = () => {
    axios.post('http://localhost:5000/logout', {}, { withCredentials: true }).catch(() => {});
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('username');
    localStorage.removeItem('token');
    setIsLoggedIn(false);
    setUsername('');
    setToken('');

  };

  return (
    <AuthContext.Provider value={{ isLoggedIn, username, token, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
