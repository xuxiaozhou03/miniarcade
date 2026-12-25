import { readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { gzipSync } from 'node:zlib';

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...await walk(full));
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

async function directoryBytes(dir) {
  let total = 0;
  for (const file of await walk(dir)) total += (await stat(file)).size;
  return total;
}

const root = process.cwd();
const assetDir = join(root, 'dist', 'assets');
const chunks = [];
for (const file of await walk(assetDir)) {
  if (!file.endsWith('.js') && !file.endsWith('.css')) continue;
  const bytes = await readFile(file);
  chunks.push({
    file: relative(join(root, 'dist'), file).replaceAll('\\\\', '/'),
    bytes: bytes.length,
    gzipBytes: gzipSync(bytes).length,
  });
}
chunks.sort((a, b) => b.bytes - a.bytes);

const packages = {};
for (const name of ['phaser', 'phaser4-rex-plugins', 'phaser-pixui']) {
  packages[name] = await directoryBytes(join(root, 'node_modules', name));
}

const report = {
  note: 'Installed package directory sizes and emitted JS/CSS chunk sizes; gzip uses Node zlib default level.',
  packages,
  chunks,
};
await writeFile(join(root, 'dist', 'bundle-size-report.json'), JSON.stringify(report, null, 2));
console.log('Installed package directory sizes (bytes):', packages);
console.log('Emitted chunks (raw/gzip bytes):');
for (const chunk of chunks) console.log(`  ${chunk.file}: ${chunk.bytes} / ${chunk.gzipBytes}`);
