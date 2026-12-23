import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Where `npm run dev` finds the mission's server. To develop against a drone instead of a mission on this computer:
//   GCS_TARGET=http://192.168.144.10:8765 npm run dev
const target = process.env.GCS_TARGET ?? 'http://127.0.0.1:8765';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: 5173,
    // What BvGcs in bv_autonomy serves besides the page.
    proxy: {
      '/ws': { target, ws: true, changeOrigin: true },
      '/camera.jpg': { target, changeOrigin: true },
      '/crop': { target, changeOrigin: true },
    },
  },
});
