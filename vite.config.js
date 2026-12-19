import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Keep the variable names from Create React App (REACT_APP_BASE_URL in .env files).
  envPrefix: ['VITE_', 'REACT_APP_'],
  build: { outDir: 'build' },
  server: { port: 3001 },
});
