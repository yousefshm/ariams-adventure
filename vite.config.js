import { defineConfig } from 'vite';

// base './' makes the build work from any sub-path (GitHub Pages project sites,
// custom domains, or a plain static server) without further configuration.
export default defineConfig({
  base: './',
  build: {
    target: 'es2019',
    chunkSizeWarningLimit: 1800,
    rollupOptions: {
      output: { manualChunks(id) { if (id.includes('node_modules/phaser')) return 'phaser'; } },
    },
  },
  server: { host: true, port: 5173 },
  preview: { host: true, port: 4173 },
});
