// Servidor da prévia: cada vídeo em /<id>/previa.html. Só no 127.0.0.1, como o Fuseco.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  publicDir: false,
  server: { host: '127.0.0.1', strictPort: true, cors: true },
  optimizeDeps: { include: ['react', 'react-dom/client', 'remotion', '@remotion/player', '@remotion/three', 'three', '@react-three/fiber'] },
});
