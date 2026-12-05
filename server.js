const express = require('express');
const path = require('node:path');
const fs = require('node:fs');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const appDir = path.join(__dirname, 'cau-1-600-glass');
const indexFile = path.join(appDir, 'index.html');

app.disable('x-powered-by');

app.use('/img', express.static(path.join(appDir, 'img'), { maxAge: '1h' }));
app.use('/assets', express.static(path.join(appDir, 'assets'), { maxAge: '1h' }));

app.get(['/', '/index.html'], (_req, res) => {
  if (!fs.existsSync(indexFile)) {
    return res.status(503).send('App bundle not built yet. Run "npm run build".');
  }
  res.sendFile(indexFile);
});

app.use((req, res) => {
  if (req.path.startsWith('/img/') || req.path.startsWith('/assets/')) {
    return res.status(404).send('Not found');
  }
  if (!fs.existsSync(indexFile)) {
    return res.status(503).send('App bundle not built yet. Run "npm run build".');
  }
  res.sendFile(indexFile);
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
