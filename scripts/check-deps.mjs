#!/usr/bin/env node
// NFR-09: the runtime `dependencies` in package.json stay next, react and react-dom. Exits 1 when
// anything else is there, naming it.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const ALLOWED = ['next', 'react', 'react-dom'];

export function extraDependencies(pkg) {
  return Object.keys(pkg.dependencies ?? {}).filter((name) => !ALLOWED.includes(name));
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const extra = extraDependencies(JSON.parse(readFileSync('package.json', 'utf8')));
  if (extra.length) {
    console.error(`NFR-09: runtime dependencies beyond ${ALLOWED.join(', ')}: ${extra.join(', ')}`);
    process.exit(1);
  }
  console.log('check-deps: ok');
}
