import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';

const filePath = (name) =>
  path.join(process.env.DATA_DIR || 'data', `${name}.json`);

export async function readAll(name) {
  return JSON.parse(await readFile(filePath(name), 'utf-8'));
}

export async function writeAll(name, items) {
  await writeFile(filePath(name), JSON.stringify(items, null, 2));
}

// Never send the password hash to the client
export function toPublicUser(user) {
  const { passwordHash, ...rest } = user;
  return rest;
}
