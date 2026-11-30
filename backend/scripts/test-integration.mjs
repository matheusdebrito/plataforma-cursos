import { spawnSync } from 'node:child_process';
import { randomBytes, randomUUID } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

const name = 'cursos-it-' + randomUUID();
const password = randomBytes(24).toString('hex');
const database = 'cursos_integration';
const storage = mkdtempSync(join(tmpdir(), 'cursos-it-'));
let containerId;
function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    encoding: 'utf8', stdio: 'inherit', ...options,
  });
  if (result.error || result.status !== 0) throw new Error(command + ' falhou (' + (result.error?.message ?? result.status) + ')');
  return result.stdout?.trim() ?? '';
}
try {
  // Nunca aceitar DATABASE_URL, nome de container ou storage fornecido pelo ambiente.
  // Criar um banco novo, sem volume externo, com senha exclusiva desta execução.
  containerId = run('docker', ['run', '--rm', '-d', '--name', name,
    '-e', 'POSTGRES_USER=integration', '-e', 'POSTGRES_PASSWORD=' + password,
    '-e', 'POSTGRES_DB=' + database, '-p', '127.0.0.1::5432', 'postgres:16-alpine'],
    { stdio: ['ignore', 'pipe', 'inherit'] });
  if (!/^[a-f0-9]{64}$/.test(containerId)) throw new Error('Identidade do container inválida');
  const port = run('docker', ['port', containerId, '5432/tcp'], { stdio: ['ignore', 'pipe', 'inherit'] });
  const match = /^127\.0\.0\.1:(\d+)$/.exec(port);
  if (!match) throw new Error('PostgreSQL de teste não está isolado em loopback');
  let ready = false;
  for (let i = 0; i < 60; i++) {
    const check = spawnSync('docker', ['exec', containerId, 'pg_isready', '-h', '127.0.0.1', '-U', 'integration', '-d', database], { stdio: 'ignore' });
    if (check.status === 0) { ready = true; break; }
    await delay(1000);
  }
  if (!ready) throw new Error('PostgreSQL de teste não iniciou');
  const identity = run('docker', ['exec', containerId, 'psql', '-U', 'integration', '-d', database, '-Atc',
    'SELECT current_database()'], { stdio: ['ignore', 'pipe', 'inherit'] });
  if (identity !== database) throw new Error('Banco de teste incorreto');
  const url = 'postgresql://integration:' + password + '@127.0.0.1:' + match[1] + '/' + database + '?schema=public';
  const env = { ...process.env, NODE_ENV: 'test', DATABASE_URL: url, CURSOS_INTEGRATION_URL: url,
    CURSOS_INTEGRATION_CONTAINER: containerId, STORAGE_TYPE: 'local', UPLOAD_DIR: storage,
    STORAGE_PUBLIC_URL: '/uploads', JWT_SECRET: randomBytes(48).toString('hex'),
    JWT_REFRESH_SECRET: randomBytes(48).toString('hex'), FRONTEND_URL: 'http://localhost:5173',
    API_PREFIX: '/api/v1', RATE_LIMIT_MAX_REQUESTS: '1000', MAX_FILE_SIZE: '1048576',
  };
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const options = { env, shell: process.platform === 'win32' };
  run(npm, ['run', 'prisma:generate'], options);
  run(npm, ['exec', '--', 'prisma', 'migrate', 'deploy'], options);
  run(npm, ['exec', '--', 'prisma', 'migrate', 'diff', '--from-schema-datasource', 'prisma/schema.prisma', '--to-schema-datamodel', 'prisma/schema.prisma', '--exit-code'], options);
  run(npm, ['exec', '--', 'vitest', 'run', '--config', 'vitest.integration.config.mts'], options);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
} finally {
  if (containerId && /^[a-f0-9]{64}$/.test(containerId)) {
    spawnSync('docker', ['rm', '-f', containerId], { stdio: 'ignore' });
  }
  rmSync(storage, { recursive: true, force: true });
}
