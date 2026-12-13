import React, { createContext } from 'react';
import Proptypes from 'prop-types';
import useAuth from './hooks/useAuth';

const Context = createContext();

function AuthProvider({ children }) {
  const {
    loading,
    authenticated,
    loginData,
    handleLogin,
    handleLogout,
  } = useAuth();
  return (
    /** This will send data to the components:
     * handle methods will deal with login and logout
     * */
    <Context.Provider
      value={{
        loading,
        authenticated,
        loginData,
        handleLogin,
        handleLogout,
      }}
    >
      {children}
    </Context.Provider>
  );
}

AuthProvider.propTypes = {
  children: Proptypes.any,
}.isRequired;

export { Context, AuthProvider };
