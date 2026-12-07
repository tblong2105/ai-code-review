# Configuration

## 1. Slash-command tokens (highest precedence)

Space-separated `key:value` tokens after the slash command
(split on the first `:`):

| Token | Values | Meaning |
| --- | --- | --- |
| `target:<branch>` | any branch | base branch to diff against |
| `source:<branch>` | any branch | branch to review (default: current) |
| `scope:<mode>` | `branch` \| `staged` \| `working` \| `commit:<a>..<b>` | what to review |
| `report-lang:<code>` | `en` \| `vi` | report language |
| `severity:<level>` | `critical` \| `high` \| `medium` | exit-gate override |
| `pack:<name>` | `java` \| `react` \| `vue` \| `angular` \| `nestjs` | force a pack |

Examples:

```text
/ai-review target:main report-lang:vi
/ai-review scope:staged
/ai-review-java target:develop
/ai-review scope:commit:abc123..def456
```

Precedence: **token > `.ai-code-review/config/ai-review.yaml` > built-in default**.

## 2. Repo config — `.ai-code-review/config/ai-review.yaml`

```yaml
reportLanguage: en        # en | vi — report output language
defaultTarget: develop    # base branch used when no target: token
activePacks:              # packs enabled for this repo
  - java
```

Also embedded (read by the agent): severity definitions, the exit gate, and the
large-diff threshold. The CLI reads only the three keys above (minimal parser,
no dependencies).

## 3. Pack config — `.ai-code-review/packs/<pack>/pack.yaml`

```yaml
name: java              # pack id
language: java          # primary language
routing:                # glob → review area
  java: ["**/*.java", "**/src/main/java/**"]
  logic: ["**/*Service*.java", "**/service/**"]
  business: ["**/domain/**", "**/policy/**"]
  config: ["**/application*.yml", "**/pom.xml"]
  security: ["**/*Security*.java", "**/filter/**"]
priority: [business, security, logic, java, config]   # review order
test:
  command: "mvn -q test"     # run to verify tests
  framework: junit5
coverage:
  tool: jacoco               # jacoco (java) | istanbul (frontend)
  command: "mvn test jacoco:report"
  reportPath: target/site/jacoco/index.html
  c0: 80                     # line/statement threshold %
  c1: 80                     # branch threshold %
  scope: changedClasses      # what the gate applies to
skills:                      # skill files under packs/<pack>/skills/
  - java-review
  - logic-review
  - business-review
  - config-review
  - security-review
  - unit-test-generation
```

Globs are matched against the repo-relative path (forward slashes).

## 4. Built-in defaults

- Base branch: `develop`
- Report language: `en`
- Exit gate: `>=1 critical OR >=2 high` → *Request changes*
- Coverage thresholds: C0/C1 ≥ 80% on changed code
- Large diff threshold: 30 files / 1500 LOC

## 5. Report language

The report (`out/review-report.md`) and PR comment follow `reportLanguage`
(`en` or `vi`). Technical terms stay in English: file/class/method names, paths,
CLI commands, severity labels, C0/C1, JaCoCo, GitNexus, CodeGraph.
