// Servidor da prévia: cada vídeo em /<id>/previa.html. Só no 127.0.0.1.
import { realpathSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  publicDir: false,
  server: {
    host: '127.0.0.1',
    strictPort: true,
    hmr: { overlay: false }, // erro de meio de trabalho da IA: a prévia mostra o próprio aviso
    // O aviso de arquivo mudado do Windows falha quando a IA apaga e regrava rápido: a prévia ficava presa numa versão velha.
    // shortcut: confere por tempo, a cada 250 ms; trocar por aviso do sistema se o consumo pesar com muitos vídeos.
    watch: { usePolling: true, interval: 250, ignored: ['**/node_modules/**', '**/versoes/**', '**/public/**'] },
    // Só a tela do app (outra porta do 127.0.0.1) lê daqui, para as fontes da prévia da marca.
    cors: { origin: /^http:\/\/127\.0\.0\.1:\d+$/ },
    // No app instalado, node_modules é um atalho para a pasta do instalador.
    fs: { allow: ['.', realpathSync.native('node_modules')] },
  },
  optimizeDeps: { include: ['react', 'react-dom/client', 'remotion', '@remotion/player', '@remotion/three', 'three', '@react-three/fiber'] },
});
