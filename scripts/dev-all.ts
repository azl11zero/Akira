import fs from 'fs';
import path from 'path';
import net from 'net';
import { spawn } from 'child_process';
import EmbeddedPostgres from 'embedded-postgres';

function isPortOpen(port: number, host = '127.0.0.1'): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(1000);
    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });
    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
    socket.once('error', () => {
      resolve(false);
    });
    socket.connect(port, host);
  });
}

async function main() {
  const dbRunning = await isPortOpen(5432);
  let pgInstance: any = null;

  if (!dbRunning) {
    const dataDir = path.resolve(process.cwd(), '.pgdata');
    pgInstance = new (EmbeddedPostgres as any)({
      databaseDir: dataDir,
      port: 5432,
      user: 'postgres',
      password: 'postgres',
      initialDatabase: 'akiracozer',
    });

    const isInitialized = fs.existsSync(path.join(dataDir, 'PG_VERSION'));
    if (!isInitialized) {
      console.log('[dev:all] Initializing embedded postgres cluster...');
      await pgInstance.initialise();
    }
    console.log('[dev:all] Starting embedded postgres on port 5432...');
    await pgInstance.start();
    console.log('[dev:all] PostgreSQL database ready.');
  } else {
    console.log('[dev:all] PostgreSQL is already running on port 5432.');
  }

  console.log('[dev:all] Launching Next.js dev server...');
  const nextCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';
  const nextDev = spawn(nextCmd, ['next', 'dev'], {
    stdio: 'inherit',
    env: { ...process.env },
  });

  const cleanup = async () => {
    if (nextDev && !nextDev.killed) {
      nextDev.kill('SIGINT');
    }
    if (pgInstance) {
      try {
        await pgInstance.stop();
      } catch {}
    }
    process.exit(0);
  };

  process.on('SIGINT', cleanup);
  process.on('SIGTERM', cleanup);
}

main().catch((err) => {
  console.error('[dev:all] Failed:', err);
  process.exit(1);
});
