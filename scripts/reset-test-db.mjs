import fs from 'node:fs';
import path from 'node:path';

const dbPath = path.resolve(process.env.DATABASE_PATH || './data/test.db');
if (!dbPath.endsWith('test.db')) {
  console.error(`Odmowa: ${dbPath} nie wygląda na bazę testową.`);
  process.exit(1);
}
for (const suffix of ['', '-wal', '-shm']) {
  fs.rmSync(dbPath + suffix, { force: true });
}
console.log(`Wyczyszczono bazę testową: ${dbPath}`);
