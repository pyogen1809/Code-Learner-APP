import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { app } from './app.js';

const PORT = Number(process.env.PORT || 3001);

const distDir = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Engineering Code Workbench listening on http://localhost:${PORT}`);
});
