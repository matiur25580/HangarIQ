import { defineConfig, type UserConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vitest reads its test options from the Vite config at runtime. Keep the
// config typed against the app's Vite installation so plugin types resolve
// consistently; the extra test property is consumed by Vitest.
const config: UserConfig & { test: { environment: 'jsdom' } } = {
  plugins: [react()],
  server: { host: '0.0.0.0', port: 5173 },
  test: { environment: 'jsdom' },
};

export default defineConfig(config);
