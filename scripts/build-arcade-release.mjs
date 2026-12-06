#!/usr/bin/env node
import { cp, mkdir, mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { execFile as execFileCallback } from 'node:child_process';

const execFile = promisify(execFileCallback);
const scriptDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(scriptDir, '..');
const arcadeDir = join(repoRoot, 'arcade');
const outputDir = resolve(process.argv[2] || join(repoRoot, 'dist', 'arcade'));
const releases = JSON.parse(await readFile(join(arcadeDir, 'release-games.json'), 'utf8'));

if (!Array.isArray(releases) || releases.length === 0) {
  console.error('No release-ready games are listed; nothing was packaged or published.');
  process.exit(2);
}
if (await exists(outputDir)) {
  console.error(`Output already exists; choose a new path: ${outputDir}`);
  process.exit(2);
}

for (const game of releases) validateRelease(game);

const tempDir = await mkdtemp(join(tmpdir(), 'coke-arcade-'));
try {
  await mkdir(dirname(outputDir), { recursive: true });
  await mkdir(outputDir, { recursive: false });
  await cp(arcadeDir, outputDir, { recursive: true, filter: (src) => !src.endsWith('/README.md') });
  const gamesDir = join(outputDir, 'games');
  await mkdir(gamesDir);

  for (const game of releases) {
    const archive = join(tempDir, `${game.slug}.tar`);
    const extractDir = join(tempDir, game.slug);
    await mkdir(extractDir);
    await execFile('git', ['archive', '--format=tar', `--output=${archive}`, game.sourceCommit, game.slug], { cwd: repoRoot });
    await execFile('tar', ['-xf', archive, '-C', extractDir], { cwd: repoRoot });
    const sourceGameDir = join(extractDir, game.slug);
    await stat(join(sourceGameDir, 'index.html'));
    await cp(sourceGameDir, join(gamesDir, game.slug), { recursive: true });
    console.log(`Packaged ${game.title} from ${game.sourceBranch}@${game.sourceCommit.slice(0, 12)}`);
  }

  console.log(`Release bundle ready: ${outputDir}`);
} catch (error) {
  await rm(outputDir, { recursive: true, force: true });
  throw error;
} finally {
  await rm(tempDir, { recursive: true, force: true });
}

function validateRelease(game) {
  if (!game || !/^[a-z0-9-]+$/.test(game.slug || '')) throw new Error('Each release needs a lowercase slug.');
  if (game.href !== `./games/${game.slug}/index.html`) throw new Error(`${game.slug}: href must target its packaged index.html.`);
  if (typeof game.title !== 'string' || !game.title.trim()) throw new Error(`${game.slug}: missing title.`);
  if (game.sourceBranch !== `codex/${game.slug}`) throw new Error(`${game.slug}: sourceBranch must be codex/${game.slug}.`);
  if (!/^[0-9a-f]{40}$/.test(game.sourceCommit || '')) throw new Error(`${game.slug}: sourceCommit must be a full 40-character Git SHA.`);
}

async function exists(path) {
  try { await stat(path); return true; } catch { return false; }
}
