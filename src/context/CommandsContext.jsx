import React, {
  createContext, useCallback, useEffect, useState,
} from 'react';
import PropTypes from 'prop-types';
import api from '../services/api';

const Context = createContext();

function CommandsProvider({ children }) {
  const [commandsList, setCommandsList] = useState([]);

  // Called on start and after a command is created, updated or deleted.
  const refreshCommands = useCallback(() => api
    .get('/commands/get')
    .then(({ data }) => {
      setCommandsList(data);
    })
    .catch((err) => {
      // eslint-disable-next-line no-console
      console.log(err);
    }), []);

  useEffect(() => {
    refreshCommands();
  }, [refreshCommands]);

  return (
    <Context.Provider value={{ commandsList, setCommandsList, refreshCommands }}>
      {children}
    </Context.Provider>
  );
}

CommandsProvider.propTypes = {
  children: PropTypes.any,
}.isRequired;

export { CommandsProvider, Context };
