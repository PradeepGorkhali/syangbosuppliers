// @ts-nocheck
import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createBackendServer } from './backend/app.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const { app, httpServer } = createBackendServer();

// Mount Vite dev middleware in development or serve built dist/ in production
if (process.env.NODE_ENV !== 'production') {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: { middlewareMode: true, hmr: false },
    appType: 'spa'
  });
  app.use(vite.middlewares);
} else {
  const distPath = path.resolve(__dirname, 'dist');
  if (fs.existsSync(distPath)) {
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }
}

const PORT = Number(process.env.PORT || 3000);
httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`Syangbo Suppliers server running on http://localhost:${PORT}`);
});
