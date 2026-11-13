import http from 'http';
import fs from 'fs';
import path from 'path';
import { handleApiRequest } from './server/apiHandler';

const PORT = process.env.PORT || 5173;

const server = http.createServer(async (req, res) => {
  if (req.url && (req.url.startsWith('/api/') || req.url === '/api' || req.url.startsWith('/api?'))) {
    await handleApiRequest(req, res);
    return;
  }

  // Serve static files from dist in production
  const distDir = path.resolve(process.cwd(), 'dist');
  if (fs.existsSync(distDir)) {
    let filePath = path.join(distDir, req.url === '/' ? 'index.html' : req.url || 'index.html');
    if (!fs.existsSync(filePath)) {
      filePath = path.join(distDir, 'index.html');
    }
    const ext = path.extname(filePath);
    const mimeMap = {
      '.html': 'text/html',
      '.js': 'application/javascript',
      '.css': 'text/css',
      '.json': 'application/json',
      '.svg': 'image/svg+xml',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.webp': 'image/webp',
    };
    const contentType = mimeMap[ext] || 'application/octet-stream';
    res.setHeader('Content-Type', contentType);
    fs.createReadStream(filePath).pipe(res);
  } else {
    res.statusCode = 404;
    res.end('Static dist folder not found. Please run vite or build the app first.');
  }
});

server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
