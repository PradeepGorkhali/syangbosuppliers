import { createBackendServer } from './app.js';

const { httpServer } = createBackendServer();

const PORT = Number(process.env.PORT || 5000);
httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`Syangbo Suppliers backend running on http://localhost:${PORT}`);
});
