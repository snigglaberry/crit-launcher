// Compile the complete shipped scripts, not just extracted feature functions.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
let count = 0;
for (const match of html.matchAll(/<script\b([^>]*)>([^]*?)<\/script\s*>/gi)) {
  const src = match[1].match(/\bsrc\s*=\s*["']([^"']+)["']/i);
  const filename = src ? src[1] : 'index.html';
  const source = src ? fs.readFileSync(path.join(root, filename), 'utf8') : match[2];
  const lineOffset = src ? 0 : html.slice(0, match.index + match[0].indexOf('>') + 1).split('\n').length - 1;
  new vm.Script(source, {filename, lineOffset});
  count++;
}
assert.ok(count > 0, 'The startup page must contain executable scripts.');
