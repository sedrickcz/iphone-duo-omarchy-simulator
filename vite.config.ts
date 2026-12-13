import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/iphone-duo-omarchy-simulator/' : '/',
  plugins: [react()],
  server: {
    host: true,
    port: 5178,
  },
});
