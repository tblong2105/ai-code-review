# Unit Test Generation — Mandatory (Jest + @nestjs/testing)

Generate/update tests for the changed NestJS code. Report language follows
`.ai-code-review/config/ai-review.yaml`; code and technical terms in English.

## Rules
1. **Framework**: Jest + `@nestjs/testing` (`Test.createTestingModule`).
   Unit tests live next to the source (`*.spec.ts`); e2e tests live in
   `test/*.e2e-spec.ts` and use `supertest` against `app.getHttpServer()`.
2. **Naming**: `should_<behavior>_when_<condition>`
   e.g. `should_throw_NotFoundException_when_user_missing`.
3. **Module setup**: build a minimal testing module with only the unit under test
   plus mocked providers (`{ provide: X, useValue: mockX }` / `useFactory`).
   - TypeORM repositories: `getRepositoryToken(Entity)`
   - Mongoose models: `getModelToken(Model.name)`
   - Prisma: mock `PrismaService` methods
   - Config: mock `ConfigService.get`
   - Override global pieces with `.overrideGuard()` / `.overrideProvider()` /
     `.overrideInterceptor()` / `.overridePipe()` when needed.
4. **Cover these per changed unit**:
   - Controllers: delegates to the service with the right args, returns mapped
     result, correct `@HttpCode`, exceptions propagate
   - Services/providers: every business branch, error paths
     (`NotFoundException`, `BadRequestException`, `ConflictException`…),
     transaction rollback paths
   - Guards: `canActivate` true/false, missing/invalid token, role metadata via
     a mocked `Reflector` and `ExecutionContext`
   - Pipes / DTOs: valid and invalid payloads through `ValidationPipe` or
     `validate()` from `class-validator` (+ `plainToInstance`)
   - Interceptors / filters: response mapping, exception → HTTP response shape
   - Gateways / queue processors / cron jobs: handler logic with mocked clients
   - New endpoints: at least one e2e happy path + one auth/validation failure
     (`app.useGlobalPipes(...)` must mirror `main.ts`)
   - New branches introduced by the diff
5. **Mocks**: mock collaborators only, never the unit under test. Reset with
   `jest.clearAllMocks()` in `afterEach`; call `app.close()` / `module.close()`
   after e2e/integration tests.
6. **Deterministic**: `jest.useFakeTimers()` for time logic; no real DB, network,
   or message broker (use mocks or an explicitly marked integration suite).
7. If a test already covers a branch → do NOT duplicate it.

## Coverage
- After writing tests, the changed files must reach the pack.yaml `coverage`
  thresholds (Istanbul C0/C1 >= 80%) or the report must list the exact missed
  lines from `coverage/coverage-summary.json`.
- Only unit tests count toward the gate; e2e results are reported separately
  (`npx jest --config ./test/jest-e2e.json`) when the repo has that config.

Every generated test must be listed in the report (file path + what it covers).
