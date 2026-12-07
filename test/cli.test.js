'use strict';

const { test } = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const CLI = path.join(__dirname, '..', 'bin', 'cli.js');
const SKILL_NAMES = [
  'ai-review',
  'ai-review-java',
  'ai-review-react',
  'ai-review-vue',
  'ai-review-angular',
  'ai-review-nestjs',
  'ai-review-help',
];

function runCli(args, env) {
  return spawnSync(process.execPath, [CLI, ...args], {
    encoding: 'utf8',
    env: { ...process.env, ...env },
  });
}

function makeTempRepo() {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-code-review-repo-'));
  fs.mkdirSync(path.join(repo, 'src'), { recursive: true });
  fs.writeFileSync(path.join(repo, 'src', 'Hello.java'), 'public class Hello {}\n');
  return repo;
}

function cleanup(dir) {
  fs.rmSync(dir, { recursive: true, force: true });
}

function readConfig(repo) {
  return fs.readFileSync(path.join(repo, '.ai-code-review', 'config', 'ai-review.yaml'), 'utf8');
}

test('help exits 0 and lists commands', () => {
  const r = runCli(['help']);
  assert.strictEqual(r.status, 0);
  assert.match(r.stdout, /setup/);
  assert.match(r.stdout, /doctor/);
});

test('unknown command fails', () => {
  const r = runCli(['frobnicate']);
  assert.notStrictEqual(r.status, 0);
  assert.match(r.stderr, /unknown command/);
});

test('unknown flags do not crash the parser', () => {
  const r = runCli(['help', '-x', '--bogus']);
  assert.strictEqual(r.status, 0, r.stderr);
  assert.match(r.stdout, /setup/);
});

test('setup copies payload and installs skills flat (name == dir)', () => {
  const repo = makeTempRepo();
  const skills = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-code-review-skills-'));
  try {
    const r = runCli(['setup', '--dir', repo], { AI_CODE_REVIEW_SKILLS: skills });
    assert.strictEqual(r.status, 0, r.stderr);

    // payload
    for (const f of [
      '.ai-code-review/core/workflow.md',
      '.ai-code-review/core/synthesizer.md',
      '.ai-code-review/core/impact-analysis.md',
      '.ai-code-review/core/report-template.md',
      '.ai-code-review/core/pr-comment.md',
      '.ai-code-review/packs/java/pack.yaml',
      '.ai-code-review/config/ai-review.yaml',
    ]) {
      assert.ok(fs.existsSync(path.join(repo, f)), `missing ${f}`);
    }
    assert.ok(fs.existsSync(path.join(repo, '.ai-code-review', 'out')));

    // skills installed FLAT under <skills>/<name>/SKILL.md (no namespace folder)
    for (const name of SKILL_NAMES) {
      const p = path.join(skills, name, 'SKILL.md');
      assert.ok(fs.existsSync(p), `skill not installed: ${name}`);
      const fm = fs.readFileSync(p, 'utf8');
      assert.match(fm, new RegExp(`^name: ${name}$`, 'm'), `frontmatter name must equal dir for ${name}`);
    }

    // config: reportLanguage en, java detected
    const cfg = readConfig(repo);
    assert.match(cfg, /reportLanguage: en/);
    assert.match(cfg, /- java/);
  } finally {
    cleanup(repo);
    cleanup(skills);
  }
});

test('setup is idempotent and does not clobber existing payload without --force', () => {
  const repo = makeTempRepo();
  const skills = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-code-review-skills-'));
  try {
    let r = runCli(['setup', '--dir', repo], { AI_CODE_REVIEW_SKILLS: skills });
    assert.strictEqual(r.status, 0, r.stderr);

    // user file inside payload must survive a re-run
    fs.writeFileSync(path.join(repo, '.ai-code-review', 'core', 'custom.md'), '# mine\n');
    fs.writeFileSync(path.join(repo, '.ai-code-review', 'config', 'ai-review.yaml'), 'reportLanguage: vi\ndefaultTarget: develop\nactivePacks: []\n');

    r = runCli(['setup', '--dir', repo], { AI_CODE_REVIEW_SKILLS: skills });
    assert.strictEqual(r.status, 0, r.stderr);
    assert.match(r.stdout, /already exists/);
    assert.ok(fs.existsSync(path.join(repo, '.ai-code-review', 'core', 'custom.md')));
    assert.match(readConfig(repo), /reportLanguage: vi/);
  } finally {
    cleanup(repo);
    cleanup(skills);
  }
});

test('setup adds .ai-code-review/ to the repo .gitignore (idempotent)', () => {
  const repo = makeTempRepo();
  const skills = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-code-review-skills-'));
  try {
    let r = runCli(['setup', '--dir', repo], { AI_CODE_REVIEW_SKILLS: skills });
    assert.strictEqual(r.status, 0, r.stderr);

    const gi = fs.readFileSync(path.join(repo, '.gitignore'), 'utf8');
    assert.match(gi, /\.ai-code-review\//, 'setup should gitignore the payload');
    const count = (gi.match(/\.ai-code-review\//g) || []).length;
    assert.strictEqual(count, 1, 'entry must not be duplicated');

    // re-run setup must not duplicate the entry
    r = runCli(['setup', '--dir', repo], { AI_CODE_REVIEW_SKILLS: skills });
    assert.strictEqual(r.status, 0, r.stderr);
    const gi2 = fs.readFileSync(path.join(repo, '.gitignore'), 'utf8');
    const count2 = (gi2.match(/\.ai-code-review\//g) || []).length;
    assert.strictEqual(count2, 1, 're-run must not duplicate the entry');
  } finally {
    cleanup(repo);
    cleanup(skills);
  }
});

test('doctor reports missing before setup and OK after', () => {
  const repo = makeTempRepo();
  const skills = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-code-review-skills-'));
  try {
    let r = runCli(['doctor', '--dir', repo], { AI_CODE_REVIEW_SKILLS: skills });
    assert.strictEqual(r.status, 0, r.stderr);
    assert.match(r.stdout, /MISS/);

    runCli(['setup', '--dir', repo], { AI_CODE_REVIEW_SKILLS: skills });
    r = runCli(['doctor', '--dir', repo], { AI_CODE_REVIEW_SKILLS: skills });
    assert.strictEqual(r.status, 0, r.stderr);
    assert.match(r.stdout, /All checks passed/);
  } finally {
    cleanup(repo);
    cleanup(skills);
  }
});

test('list shows packs and activation state', () => {
  const repo = makeTempRepo();
  const skills = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-code-review-skills-'));
  try {
    runCli(['setup', '--dir', repo], { AI_CODE_REVIEW_SKILLS: skills });
    const r = runCli(['list', '--dir', repo], { AI_CODE_REVIEW_SKILLS: skills });
    assert.strictEqual(r.status, 0, r.stderr);
    assert.match(r.stdout, /java/);
    assert.match(r.stdout, /react/);
    assert.match(r.stdout, /vue/);
    assert.match(r.stdout, /angular/);
    assert.match(r.stdout, /nestjs/);
  } finally {
    cleanup(repo);
    cleanup(skills);
  }
});

test('setup auto-activates nestjs from @nestjs/core or nest-cli.json', () => {
  const skills = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-code-review-skills-'));
  const byDep = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-code-review-repo-'));
  const byCli = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-code-review-repo-'));
  const plainTs = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-code-review-repo-'));
  try {
    fs.writeFileSync(path.join(byDep, 'package.json'), JSON.stringify({ dependencies: { '@nestjs/core': '^10.0.0' } }));
    fs.writeFileSync(path.join(byCli, 'nest-cli.json'), '{}');
    fs.writeFileSync(path.join(plainTs, 'package.json'), JSON.stringify({ dependencies: { express: '^4.0.0' } }));

    for (const repo of [byDep, byCli]) {
      const r = runCli(['setup', '--dir', repo], { AI_CODE_REVIEW_SKILLS: skills });
      assert.strictEqual(r.status, 0, r.stderr);
      assert.match(readConfig(repo), /- nestjs/);
    }

    const r = runCli(['setup', '--dir', plainTs], { AI_CODE_REVIEW_SKILLS: skills });
    assert.strictEqual(r.status, 0, r.stderr);
    assert.doesNotMatch(readConfig(plainTs), /- nestjs/);
  } finally {
    for (const d of [skills, byDep, byCli, plainTs]) cleanup(d);
  }
});

test('add activates a pack and copies it into the payload', () => {
  const repo = makeTempRepo();
  const skills = fs.mkdtempSync(path.join(os.tmpdir(), 'ai-code-review-skills-'));
  try {
    runCli(['setup', '--dir', repo], { AI_CODE_REVIEW_SKILLS: skills });

    const r = runCli(['add', 'react', '--dir', repo], { AI_CODE_REVIEW_SKILLS: skills });
    assert.strictEqual(r.status, 0, r.stderr);
    assert.ok(fs.existsSync(path.join(repo, '.ai-code-review', 'packs', 'react', 'pack.yaml')));
    assert.match(readConfig(repo), /- react/);
    assert.match(readConfig(repo), /- java/);

    // add is idempotent
    const r2 = runCli(['add', 'react', '--dir', repo], { AI_CODE_REVIEW_SKILLS: skills });
    assert.strictEqual(r2.status, 0, r2.stderr);

    // unknown pack fails
    const r3 = runCli(['add', 'cobol', '--dir', repo], { AI_CODE_REVIEW_SKILLS: skills });
    assert.notStrictEqual(r3.status, 0);
  } finally {
    cleanup(repo);
    cleanup(skills);
  }
});

test('context works in a real git repo (branch scope)', () => {
  const repo = makeTempRepo();
  try {
    const git = (args) => spawnSync('git', args, { cwd: repo, encoding: 'utf8' });
    git(['init', '-q']);
    git(['config', 'user.email', 'test@example.com']);
    git(['config', 'user.name', 'Test']);
    git(['checkout', '-q', '-b', 'develop']);
    git(['add', '.']);
    git(['commit', '-q', '-m', 'base']);
    git(['checkout', '-q', '-b', 'feature']);
    fs.writeFileSync(path.join(repo, 'src', 'Hello.java'), 'public class Hello { public static void main(String[] a) {} }\n');
    git(['add', '.']);
    git(['commit', '-q', '-m', 'update']);

    const r = runCli(['context', '--dir', repo, '--target', 'develop']);
    assert.strictEqual(r.status, 0, r.stderr);
    const ctx = fs.readFileSync(path.join(repo, '.ai-code-review', 'out', 'context.md'), 'utf8');
    assert.match(ctx, /Changed files: 1/);
    assert.match(ctx, /Hello\.java/);
    assert.match(ctx, /Scope: branch/);
    assert.match(ctx, /Base branch: develop/);
  } finally {
    cleanup(repo);
  }
});

test('context fails outside a git repo', () => {
  const repo = makeTempRepo();
  try {
    const r = runCli(['context', '--dir', repo]);
    assert.notStrictEqual(r.status, 0);
    assert.match(r.stderr, /Not a git repository/);
  } finally {
    cleanup(repo);
  }
});
