import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3000;
const isProd = process.env.NODE_ENV === 'production';

app.use(express.json());

// API: Verify password gate
app.post('/api/verify-access', (req, res) => {
  const { password } = req.body;
  if (password === 'guidacni') {
    return res.json({ success: true, token: 'cni-session-valid' });
  }
  return res.status(401).json({ success: false, message: 'Password non corretta. Inserisci "guidacni".' });
});

// Configure Vite or Static serving
async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(port, () => {
    console.log(`IngegnerIA dev server running on port ${port}`);
  });
}

startServer();
