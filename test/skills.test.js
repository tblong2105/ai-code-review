'use strict';

const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const { parseYaml } = require('../src/core/configLoader');

const ROOT = path.join(__dirname, '..');
const SKILLS_DIR = path.join(ROOT, 'skills');
const TEMPLATE_DIR = path.join(ROOT, 'template');
const REVIEW_SKILLS = ['ai-review', 'ai-review-java', 'ai-review-react', 'ai-review-vue', 'ai-review-angular', 'ai-review-nestjs'];

function frontmatter(file) {
  const text = fs.readFileSync(file, 'utf8');
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(text);
  assert.ok(m, `missing YAML frontmatter in ${file}`);
  return parseYaml(m[1]);
}

test('every skill has name == dir, description, and (for review skills) argument-hint', () => {
  const dirs = fs.readdirSync(SKILLS_DIR).filter((d) => fs.existsSync(path.join(SKILLS_DIR, d, 'SKILL.md')));
  assert.ok(dirs.length >= 6, 'expected at least 6 skills');

  for (const name of dirs) {
    const fm = frontmatter(path.join(SKILLS_DIR, name, 'SKILL.md'));
    assert.strictEqual(fm.name, name, `frontmatter name must equal directory for ${name}`);
    assert.ok(fm.description && typeof fm.description === 'string' && fm.description.length > 10, `description required for ${name}`);
    if (REVIEW_SKILLS.includes(name)) {
      assert.ok(fm['argument-hint'], `argument-hint required for ${name}`);
    }
  }
});

test('skill bodies reference the payload check and includeIgnoredFiles guidance', () => {
  for (const name of REVIEW_SKILLS) {
    const text = fs.readFileSync(path.join(SKILLS_DIR, name, 'SKILL.md'), 'utf8');
    assert.match(text, /includeIgnoredFiles: true/, name);
    assert.match(text, /\.ai-code-review\/config\/ai-review\.yaml/, name);
    assert.match(text, /core\/workflow\.md/, name);
    assert.match(text, /review-report\.md/, name);
  }
});

test('every pack parses and lists existing skill files', () => {
  const packsDir = path.join(TEMPLATE_DIR, 'packs');
  const packs = fs.readdirSync(packsDir).filter((p) => fs.existsSync(path.join(packsDir, p, 'pack.yaml')));
  assert.deepStrictEqual(packs.sort(), ['angular', 'java', 'nestjs', 'react', 'vue']);

  for (const name of packs) {
    const cfg = parseYaml(fs.readFileSync(path.join(packsDir, name, 'pack.yaml'), 'utf8'));
    assert.strictEqual(cfg.name, name, `pack name must equal dir for ${name}`);
    assert.ok(cfg.language, `language required for ${name}`);
    assert.ok(Array.isArray(cfg.priority) && cfg.priority.length > 0, `priority required for ${name}`);
    assert.ok(Array.isArray(cfg.skills) && cfg.skills.length > 0, `skills required for ${name}`);
    assert.ok(cfg.test && cfg.test.command, `test.command required for ${name}`);
    assert.ok(cfg.coverage && cfg.coverage.command && cfg.coverage.reportPath, `coverage required for ${name}`);

    for (const skill of cfg.skills) {
      const p = path.join(packsDir, name, 'skills', `${skill}.md`);
      assert.ok(fs.existsSync(p), `pack ${name} references missing skill ${skill}`);
    }
  }
});

test('default repo config parses to en/develop/[]', () => {
  const cfg = parseYaml(fs.readFileSync(path.join(TEMPLATE_DIR, 'config', 'ai-review.yaml'), 'utf8'));
  assert.strictEqual(cfg.reportLanguage, 'en');
  assert.strictEqual(cfg.defaultTarget, 'develop');
  assert.deepStrictEqual(cfg.activePacks, []);
});

test('template core files exist', () => {
  for (const f of ['workflow.md', 'synthesizer.md', 'impact-analysis.md', 'report-template.md', 'pr-comment.md']) {
    assert.ok(fs.existsSync(path.join(TEMPLATE_DIR, 'core', f)), `missing template/core/${f}`);
  }
});
