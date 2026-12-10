import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import mongoose from 'mongoose';
import { connectDb } from '../src/config/db.js';
import { Migration } from '../src/models/Migration.js';

const backendRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const migrationsDir = join(backendRoot, 'src', 'migrations');

function checksum(filePath) {
  return createHash('sha256').update(readFileSync(filePath)).digest('hex');
}

async function run() {
  await connectDb();

  const files = readdirSync(migrationsDir)
    .filter((name) => /^\d+-.+\.js$/.test(name))
    .sort();

  for (const file of files) {
    const existing = await Migration.findOne({ name: file });
    if (existing) {
      console.log(`skip ${file}`);
      continue;
    }

    const filePath = join(migrationsDir, file);
    const migration = await import(pathToFileURL(filePath).href);
    if (typeof migration.up !== 'function') {
      throw new Error(`Migration ${file} does not export up()`);
    }

    console.log(`apply ${file}`);
    await migration.up();
    await Migration.create({
      name: file,
      checksum: checksum(filePath)
    });
  }

  await mongoose.disconnect();
  console.log('Migrations completed.');
}

run().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
