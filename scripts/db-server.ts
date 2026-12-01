import fs from 'fs';
import path from 'path';
import EmbeddedPostgres from 'embedded-postgres';

async function main() {
  const dataDir = path.resolve(process.cwd(), '.pgdata');
  const pg = new (EmbeddedPostgres as any)({
    databaseDir: dataDir,
    port: 5432,
    user: 'postgres',
    password: 'postgres',
    initialDatabase: 'akiracozer',
  });

  const isInitialized = fs.existsSync(path.join(dataDir, 'PG_VERSION'));
  if (!isInitialized) {
    console.log('Initializing embedded postgres cluster...');
    await pg.initialise();
  }

  console.log('Starting embedded postgres on port 5432...');
  await pg.start();
  console.log('PostgreSQL is ready at localhost:5432/akiracozer');
  
  // Keep process alive
  setInterval(() => {}, 60000);
}

main().catch(err => {
  console.error('Error starting embedded postgres:', err);
  process.exit(1);
});
