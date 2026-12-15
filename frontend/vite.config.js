import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Initial Vite configuration.
// Taline will add VitePWA(...) from 'vite-plugin-pwa' into the plugins array.
export default defineConfig({
  plugins: [react()],
});
