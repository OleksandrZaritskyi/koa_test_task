require('dotenv').config();
const fs = require('fs');
const path = require('path');
const db = require('./index');

const runMigrations = async () => {
  const migrationsDir = path.join(__dirname, '..', '..', 'migrations');
  const files = fs.readdirSync(migrationsDir).sort();

  for (const file of files) {
    if (file.endsWith('.sql')) {
      const filePath = path.join(migrationsDir, file);
      const sql = fs.readFileSync(filePath, 'utf8');
      console.log(`Running migration: ${file}`);
      await db.query(sql);
    }
  }

  console.log('Migrations completed');
  await db.pool.end();
  process.exit(0);
};

runMigrations().catch(async (err) => {
  console.error('Migration failed:', err);
  await db.pool.end();
  process.exit(1);
});
