import { cp, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const project = new URL('../', import.meta.url);
const output = new URL('dist/', project);
const publicFiles = [
  'index.html', 'styles.css', 'app.js', 'model.js',
  'manifest.webmanifest', 'sw.js', 'assets',
];

await mkdir(output, { recursive: true });
await Promise.all(publicFiles.map(name => cp(
  fileURLToPath(new URL(name, project)),
  fileURLToPath(new URL(name, output)),
  { recursive: name === 'assets' },
)));
console.log('Build statis siap di dist/');
