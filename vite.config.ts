import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // In development, forward the contact form to the local email server (npm start).
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
  build: {
    target: 'es2022',
  },
});
