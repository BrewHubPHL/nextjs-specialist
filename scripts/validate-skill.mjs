#!/usr/bin/env node
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const SKILL_NAME = 'nextjs-specialist';

const REQUIRED_FILES = [
  'SKILL.md',
  'README.md',
  'AGENTS.md',
  'anti-patterns.md',
  'patterns/app-router.md',
  'patterns/server-components.md',
  'patterns/server-actions.md',
  'patterns/use-cache.md',
  'patterns/route-handlers.md',
  'patterns/deployment-workers.md',
  'examples/brew-hub-integration.md',
  'references/official-docs-links.md',
];

const REQUIRED_FRONTMATTER_KEYS = ['name', 'description'];

function parseFrontmatter(content) {
  const match = content.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return null;
  const result = {};
  for (const line of match[1].split('\n')) {
    const idx = line.indexOf(':');
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let value = line.slice(idx + 1).trim();
    if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
    result[key] = value;
  }
  return result;
}

let failed = false;

for (const rel of REQUIRED_FILES) {
  if (!existsSync(join(root, rel))) {
    console.error(`MISSING: ${rel}`);
    failed = true;
  }
}

const skillContent = readFileSync(join(root, 'SKILL.md'), 'utf8');
const fm = parseFrontmatter(skillContent);

if (!fm) {
  console.error('SKILL.md: missing YAML frontmatter');
  failed = true;
} else {
  for (const key of REQUIRED_FRONTMATTER_KEYS) {
    if (!fm[key]) {
      console.error(`SKILL.md: missing frontmatter key "${key}"`);
      failed = true;
    }
  }
  if (fm.name !== SKILL_NAME) {
    console.error(`SKILL.md: name must be "${SKILL_NAME}"`);
    failed = true;
  }
  if (fm.description?.length > 1024) {
    console.error('SKILL.md: description exceeds 1024 chars');
    failed = true;
  }
}

if (failed) process.exit(1);
console.log('validate-skill: OK');
