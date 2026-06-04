const http = require('http');
const app = require('./src/app');
const connectDB = require('./src/config/db');
const { port } = require('./src/config/env');

async function start() {
  await connectDB();

  const server = http.createServer(app);

  server.listen(port, () => {
    console.log(`[server] UA Inventory backend running on port ${port}`);
  });
}

start().catch((err) => {
  console.error('[server] Failed to start server:', err);
  process.exit(1);
});


