import React from 'react';

import { AuthProvider } from './context/AuthContext';
import { CommandsProvider } from './context/CommandsContext';
import Routes from './components/Router/routes';

import './App.css';

function App() {
  return (
    <AuthProvider>
      <CommandsProvider>
        <div className="App">
          <Routes />
        </div>
      </CommandsProvider>
    </AuthProvider>
  );
}

export default App;
