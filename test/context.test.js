'use strict';

const { test } = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const CLI = path.join(__dirname, '..', 'bin', 'cli.js');

function runCli(args, env) {
  return spawnSync(process.execPath, [CLI, ...args], {
    encoding: 'utf8',
    env: { ...process.env, ...env },
  });
}

function initGitRepo(dir) {
  const git = (args) => {
    const r = spawnSync('git', args, { cwd: dir, encoding: 'utf8' });
    if (r.status !== 0) throw new Error(`git ${args.join(' ')} failed: ${r.stderr}`);
    return r.stdout.trim();
  };
  git(['init', '-q']);
  git(['config', 'user.email', 'test@example.com']);
  git(['config', 'user.name', 'Test']);
  return git;
}

function setup() {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-code-review-ctx-'));
  const git = initGitRepo(repo);

  git(['checkout', '-q', '-b', 'develop']);
  fs.writeFileSync(path.join(repo, 'a.txt'), 'line1\n');
  git(['add', '.']);
  git(['commit', '-q', '-m', 'base']);

  git(['checkout', '-q', '-b', 'feature']);
  fs.writeFileSync(path.join(repo, 'a.txt'), 'line1\nline2\n');
  fs.writeFileSync(path.join(repo, 'b.txt'), 'new\n');
  git(['add', '.']);
  git(['commit', '-q', '-m', 'feature change']);

  const developHead = git(['rev-parse', 'develop']);
  return { repo, git, developHead };
}

test('branch scope: diffs feature vs develop via merge-base', () => {
  const { repo, developHead } = setup();
  try {
    const r = runCli(['context', '--dir', repo, '--target', 'develop']);
    assert.strictEqual(r.status, 0, r.stderr);
    const file = path.join(repo, '.ai-code-review', 'out', 'context.md');
    const ctx = fs.readFileSync(file, 'utf8');

    assert.match(ctx, /Source branch: feature/);
    assert.match(ctx, /Base branch: develop \(develop\)/);
    assert.match(ctx, new RegExp(`Merge base: ${developHead}`));
    assert.match(ctx, /Changed files: 2/);
    assert.match(ctx, /Added lines: 2 \| Removed lines: 0/);
    assert.match(ctx, /a\.txt/);
    assert.match(ctx, /b\.txt/);
    assert.match(ctx, /\+line2/); // the actual added line is in the diff
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
  }
});

test('staged scope: only staged changes are collected', () => {
  const { repo, git } = setup();
  try {
    git(['checkout', '-q', 'feature']);
    fs.writeFileSync(path.join(repo, 'c.txt'), 'staged\n');
    git(['add', 'c.txt']);

    const r = runCli(['context', '--dir', repo, '--scope', 'staged']);
    assert.strictEqual(r.status, 0, r.stderr);
    const ctx = fs.readFileSync(path.join(repo, '.ai-code-review', 'out', 'context.md'), 'utf8');
    assert.match(ctx, /Scope: staged/);
    assert.match(ctx, /c\.txt/);
    assert.match(ctx, /Changed files: 1/);
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
  }
});

test('commit scope: commit:a..b is supported', () => {
  const { repo, developHead } = setup();
  try {
    const r = runCli(['context', '--dir', repo, '--scope', `commit:${developHead}..HEAD`]);
    assert.strictEqual(r.status, 0, r.stderr);
    const ctx = fs.readFileSync(path.join(repo, '.ai-code-review', 'out', 'context.md'), 'utf8');
    assert.match(ctx, /Scope: commit/);
    assert.match(ctx, /Changed files: 2/);
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
  }
});

test('missing base branch is reported, not fatal', () => {
  const { repo } = setup();
  try {
    const r = runCli(['context', '--dir', repo, '--target', 'nope']);
    assert.strictEqual(r.status, 0, r.stderr);
    const ctx = fs.readFileSync(path.join(repo, '.ai-code-review', 'out', 'context.md'), 'utf8');
    assert.match(ctx, /Notes/);
    assert.match(ctx, /Base branch 'nope' not found/);
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
  }
});
