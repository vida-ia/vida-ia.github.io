import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';

const FORBIDDEN = /Math\.random|\bDate\b|\bperformance\b|\beval\(|new Function|\bprocess\.|from ['"](node:|\.\.\/io\/)/;

test('sim core is pure', () => {
  const dir = new URL('../src/sim/', import.meta.url);
  const files = readdirSync(dir);
  assert.ok(files.length > 0);
  for (const file of files) {
    assert.doesNotMatch(readFileSync(new URL(file, dir), 'utf8'), FORBIDDEN, file);
  }
});
