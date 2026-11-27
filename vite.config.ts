import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/ruang-tka-biologi/',
  plugins: [react()],
});
