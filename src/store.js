import { readFile, writeFile } from 'node:fs/promises';

const file = () => process.env.DATA_FILE || 'data/students.json';

export async function readAll() {
  return JSON.parse(await readFile(file(), 'utf-8'));
}

export async function writeAll(items) {
  await writeFile(file(), JSON.stringify(items, null, 2));
}
