import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.join(__dirname, 'dist');
const indexHtmlPath = path.join(distDir, 'index.html');

if (!fs.existsSync(indexHtmlPath)) {
  execSync('npm run build', { cwd: __dirname, stdio: 'inherit' });
}

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(express.static(distDir));

app.get('*', (_req, res) => {
  res.sendFile(indexHtmlPath);
});

app.listen(port, '0.0.0.0', () => {
  console.log(`AutoTrack server listening on http://0.0.0.0:${port}`);
});
