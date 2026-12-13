import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5180,
    strictPort: true,
    // The Express API runs on :5050 during development.
    proxy: { '/api': 'http://localhost:5050' },
  },
});
