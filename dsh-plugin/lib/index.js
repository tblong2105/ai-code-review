import { defineTool } from '@deepseek-ai/dsh-tools'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'
import { spawnSync } from 'node:child_process'

// A plugin is a function with optional `name`, `inject`, and `apply(ctx)` fields.
// `inject: ['tools']` tells Cordis to wait for the tool registry before calling apply.
export const name = '@tabilo/ai-code-review-dsh'
export const inject = ['tools']

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const require = createRequire(import.meta.url)

/**
 * Resolve the @tabilo/ai-code-review engine (CommonJS) from either:
 *  1. the installed npm package `@tabilo/ai-code-review` (published scenario), or
 *  2. the repo-root `src/core` (local dev inside this repo, before publishing).
 * The engine is dependency-free Node.js, so we reuse it verbatim — no Copilot
 * skill/markdown is loaded by dsh.
 */
function loadEngine() {
  const candidates = [
    '@tabilo/ai-code-review/src/core/context.js',
    '@tabilo/ai-code-review/src/core/configLoader.js',
    '@tabilo/ai-code-review/src/core/template.js',
    path.resolve(__dirname, '..', '..', 'src', 'core', 'context.js'),
    path.resolve(__dirname, '..', '..', 'src', 'core', 'configLoader.js'),
    path.resolve(__dirname, '..', '..', 'src', 'core', 'template.js'),
  ]
  const mods = {}
  for (const c of candidates) {
    try {
      const m = require(c)
      const key = c.includes('context.js')
        ? 'context'
        : c.includes('configLoader.js')
          ? 'configLoader'
          : 'template'
      if (!mods[key]) mods[key] = m
    } catch {
      /* try next candidate */
    }
  }
  if (!mods.context || !mods.configLoader || !mods.template) {
    throw new Error(
      'ai-code-review engine not found. Install @tabilo/ai-code-review or run the plugin from the repo root.'
    )
  }
  return mods
}

const IGNORED_DIRS = new Set([
  'node_modules',
  '.git',
  'dist',
  'build',
  'target',
  'coverage',
  '.next',
  '.nuxt',
  'out',
  '.ai-code-review',
])

function dependsOnNest(pkgFile) {
  try {
    return fs.readFileSync(pkgFile, 'utf8').includes('"@nestjs/core"')
  } catch {
    return false
  }
}

/** Cheap language detection over the repo tree (mirrors src/commands/setup.js). */
function detectLanguages(repoRoot) {
  const found = new Set()
  let scanned = 0
  const MAX = 20000
  function walk(dir) {
    if (scanned > MAX) return
    let entries
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true })
    } catch {
      return
    }
    for (const e of entries) {
      if (scanned > MAX) return
      scanned++
      if (e.isDirectory()) {
        if (!IGNORED_DIRS.has(e.name)) walk(path.join(dir, e.name))
        continue
      }
      const rel = path.relative(repoRoot, path.join(dir, e.name)).replace(/\\/g, '/')
      if (rel.endsWith('.java')) found.add('java')
      else if (rel.endsWith('.jsx') || rel.endsWith('.tsx')) found.add('react')
      else if (rel.endsWith('.vue')) found.add('vue')
      else if (rel === 'angular.json') found.add('angular')
      else if (e.name === 'nest-cli.json' || (e.name === 'package.json' && dependsOnNest(path.join(dir, e.name))))
        found.add('nestjs')
    }
  }
  if (fs.existsSync(repoRoot)) walk(repoRoot)
  return [...found]
}

/**
 * Pick which packs to run.
 * @param {object} engine
 * @param {string} repoRoot
 * @param {object} cfg configLoader.load() result
 * @param {string|undefined} forcedPack explicit pack name from the `pack` param
 * @returns {Array<{name,language,routing,priority,test,coverage,skills}>}
 */
function resolvePacks(engine, repoRoot, cfg, forcedPack) {
  const { configLoader, template } = engine
  let candidates = []
  if (forcedPack) candidates = [forcedPack]
  else if (Array.isArray(cfg.activePacks) && cfg.activePacks.length) candidates = cfg.activePacks
  else candidates = detectLanguages(repoRoot)

  const available = new Set(template.availablePacks())
  const packs = []
  for (const name of candidates) {
    if (!available.has(name)) continue
    const yamlPath = path.join(template.TEMPLATE_DIR, 'packs', name, 'pack.yaml')
    let parsed = {}
    try {
      parsed = configLoader.parseYaml(fs.readFileSync(yamlPath, 'utf8'))
    } catch {
      continue
    }
    packs.push({
      name,
      language: parsed.language || name,
      routing: parsed.routing || {},
      priority: parsed.priority || [],
      test: parsed.test || null,
      coverage: parsed.coverage || null,
      skills: Array.isArray(parsed.skills) ? parsed.skills : [],
    })
  }
  return packs
}

/**
 * Run a pack's test + coverage commands via child_process (shell).
 * Returns raw output + thresholds; the model applies the gate (deterministic
 * parsing can be added later in src/core/coverage.js).
 */
function runCoverageGate(repoRoot, pack, timeoutMs = 300000) {
  const run = (cmd) => {
    if (!cmd) return { ran: false, stdout: '', error: 'no command' }
    const res = spawnSync(cmd, { cwd: repoRoot, shell: true, encoding: 'utf8', timeout: timeoutMs })
    return {
      ran: true,
      stdout: (res.stdout || '') + (res.stderr || ''),
      status: res.status,
      error: res.error ? String(res.error) : null,
    }
  }
  const test = run(pack.test && pack.test.command)
  const coverage = run(pack.coverage && pack.coverage.command)
  const reportPath = pack.coverage && pack.coverage.reportPath
    ? path.resolve(repoRoot, pack.coverage.reportPath)
    : null
  return {
    name: pack.name,
    test: { command: pack.test && pack.test.command, ...test },
    coverage: {
      command: pack.coverage && pack.coverage.command,
      tool: pack.coverage && pack.coverage.tool,
      c0: pack.coverage && pack.coverage.c0,
      c1: pack.coverage && pack.coverage.c1,
      scope: pack.coverage && pack.coverage.scope,
      reportPath,
      exists: reportPath ? fs.existsSync(reportPath) : false,
      ...coverage,
    },
  }
}

/**
 * Fallback impact analysis: extract symbol-ish tokens (class/file base names)
 * from changed files and grep the repo for them (JS-based, cross-platform).
 * @returns {string[]} affected file paths (relative to repoRoot)
 */
function impactGrep(repoRoot, changedFilesRaw) {
  const files = String(changedFilesRaw || '')
    .split('\n')
    .map((l) => l.replace(/^[A-Z]\t/, '').trim())
    .filter(Boolean)
    .map((l) => l.split('\t').pop())
    .filter(Boolean)

  const tokens = new Set()
  for (const f of files) {
    const base = path.basename(f).replace(/\.[^.]+$/, '')
    if (base.length >= 3) tokens.add(base)
    // also capture PascalCase / camelCase class-ish words
    for (const m of base.matchAll(/[A-Z][a-z0-9]+|[a-z0-9]+/g)) {
      if (m[0].length >= 4) tokens.add(m[0])
    }
  }
  if (tokens.size === 0) return []

  const hits = new Set()
  function walk(dir) {
    let entries
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true })
    } catch {
      return
    }
    for (const e of entries) {
      if (IGNORED_DIRS.has(e.name)) continue
      const full = path.join(dir, e.name)
      if (e.isDirectory()) {
        walk(full)
        continue
      }
      let text
      try {
        text = fs.readFileSync(full, 'utf8')
      } catch {
        continue
      }
      for (const t of tokens) {
        if (text.includes(t)) {
          hits.add(path.relative(repoRoot, full).replace(/\\/g, '/'))
          break
        }
      }
    }
  }
  walk(repoRoot)
  return [...hits]
}

/** Concatenate a pack's skill markdown files into one checklist string. */
function loadPackSkills(engine, pack) {
  const dir = path.join(engine.template.TEMPLATE_DIR, 'packs', pack.name, 'skills')
  if (!fs.existsSync(dir)) return ''
  const parts = []
  for (const f of fs.readdirSync(dir).filter((n) => n.endsWith('.md'))) {
    parts.push(`\n===== ${pack.name}/skills/${f} =====\n`)
    try {
      parts.push(fs.readFileSync(path.join(dir, f), 'utf8'))
    } catch {
      /* skip */
    }
  }
  return parts.join('\n')
}

export function apply(ctx) {
  ctx.tools.register(
    defineTool({
      name: 'ai_code_review',
      description:
        'AI code-review for a git repo. action=context collects the branch/PR diff into ' +
        '.ai-code-review/out/context.md. action=review collects context, resolves language packs, ' +
        'runs tests + coverage gate, performs impact analysis (grep fallback), and returns pack ' +
        'review checklists so the model can review and write .ai-code-review/out/review-report.md. ' +
        'Works on both dsh web and dsh headless.',
      parameters: {
        action: {
          type: 'string',
          description: 'What to do: "context" (collect diff only) or "review" (full review data).',
        },
        repoRoot: {
          type: 'string',
          description: 'Absolute path to the git repository root to review.',
        },
        target: {
          type: 'string',
          description: 'Base branch to diff against (default: develop, or repo config defaultTarget).',
        },
        source: {
          type: 'string',
          description: 'Source branch name (default: current HEAD branch).',
        },
        scope: {
          type: 'string',
          description: 'Scope: branch | staged | working | commit:<a>..<b> (default: branch).',
        },
        pack: {
          type: 'string',
          description: 'Force a single pack: java | react | vue | angular | nestjs (overrides auto-detect).',
        },
        reportLang: {
          type: 'string',
          description: 'Report language hint for the model: en | vi (default: en).',
        },
      },
      output: {
        // dsh-tools requires object schemas to declare additionalProperties explicitly.
        schema: { type: 'object', additionalProperties: true },
        render: (_args, value) => [{ type: 'text', text: renderSummary(value) }],
      },
      async execute(args) {
        const engine = loadEngine()
        const repoRoot = path.resolve(args.repoRoot || process.cwd())
        const action = args.action || 'review'

        if (action === 'context') {
          const r = engine.context.collectContext(repoRoot, {
            target: args.target,
            source: args.source,
            scope: args.scope,
          })
          if (!r.ok) return { ok: false, error: r.error }
          return {
            ok: true,
            action: 'context',
            contextFile: r.file,
            changedFiles: r.changedFiles,
            added: r.added,
            removed: r.removed,
            source: r.source,
            baseRef: r.baseRef,
            notes: r.notes,
          }
        }

        // action === 'review'
        const ctxResult = engine.context.collectContext(repoRoot, {
          target: args.target,
          source: args.source,
          scope: args.scope,
        })
        if (!ctxResult.ok) return { ok: false, error: ctxResult.error }

        const cfg = engine.configLoader.load(repoRoot)
        const packs = resolvePacks(engine, repoRoot, cfg, args.pack)
        const gates = packs.map((p) => runCoverageGate(repoRoot, p))
        const impacted = impactGrep(repoRoot, ctxResult.changedFiles)
        const packSkillsText = packs.map((p) => loadPackSkills(engine, p)).join('\n')

        return {
          ok: true,
          action: 'review',
          contextFile: ctxResult.file,
          changedFiles: ctxResult.changedFiles,
          added: ctxResult.added,
          removed: ctxResult.removed,
          source: ctxResult.source,
          baseRef: ctxResult.baseRef,
          notes: ctxResult.notes,
          config: {
            reportLanguage: args.reportLang || cfg.reportLanguage || 'en',
            defaultTarget: cfg.defaultTarget,
            activePacks: cfg.activePacks,
          },
          packs: packs.map((p, i) => ({
            name: p.name,
            language: p.language,
            priority: p.priority,
            routing: p.routing,
            skills: p.skills,
            gate: gates[i],
          })),
          impactedFiles: impacted,
          packSkillsText,
        }
      },
    })
  )
}

/** Build a short markdown summary from the tool's returned object. */
function renderSummary(value) {
  if (!value || value.ok === false) {
    return `# ai_code_review\n\nError: ${value && value.error ? value.error : 'unknown failure'}`
  }
  if (value.action === 'context') {
    return [
      `# ai_code_review — context collected`,
      ``,
      `- Context file: \`${value.contextFile}\``,
      `- Changed files: ${value.changedFiles} (+${value.added} / -${value.removed})`,
      `- Source: ${value.source} → Base: ${value.baseRef}`,
      ...(value.notes && value.notes.length ? [`\nNotes:\n${value.notes.map((n) => `- ${n}`).join('\n')}`] : []),
      ``,
      `Read the context file (via the fs tool) to see the full diff, then run action=review.`,
    ].join('\n')
  }

  const lines = [
    `# ai_code_review — review data`,
    ``,
    `- Context file: \`${value.contextFile}\` (read it via the fs tool for the full diff)`,
    `- Changed files: ${value.changedFiles} (+${value.added} / -${value.removed})`,
    `- Source: ${value.source} → Base: ${value.baseRef}`,
    `- Report language: ${value.config && value.config.reportLanguage}`,
    ``,
    `## Packs`,
  ]
  for (const p of value.packs || []) {
    lines.push(
      ``,
      `### ${p.name} (${p.language})`,
      `- Priority: ${p.priority.join(' > ')}`,
      `- Skills: ${p.skills.join(', ')}`,
      `- Test: \`${p.gate.test.command || '(none)'}\` (status ${p.gate.test.status ?? 'n/a'})`,
      `- Coverage: \`${p.gate.coverage.command || '(none)'}\` tool=${p.gate.coverage.tool} c0=${p.gate.coverage.c0} c1=${p.gate.coverage.c1} reportExists=${p.gate.coverage.exists}`,
    )
  }
  lines.push(
    ``,
    `## Impact analysis (grep fallback)`,
    value.impactedFiles && value.impactedFiles.length
      ? value.impactedFiles.map((f) => `- \`${f}\``).join('\n')
      : '(no affected files detected)',
    ``,
    `## Pack review checklists`,
    `The full pack skill checklists are in the \`packSkillsText\` field — apply them to the diff and write \`.ai-code-review/out/review-report.md\` (via the fs tool).`,
  )
  return lines.join('\n')
}
