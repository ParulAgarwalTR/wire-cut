import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// When the real API is ready, set VITE_API_URL and VITE_USE_MOCK=false in .env
export default defineConfig({
  plugins: [react()],
});
