import { beforeAll, beforeEach, afterAll, describe, expect, it } from 'vitest';
import type { Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { randomUUID } from 'node:crypto';

const databaseUrl = process.env.DATABASE_URL;
if (process.env.NODE_ENV !== 'test' || !databaseUrl ||
    databaseUrl !== process.env.CURSOS_INTEGRATION_URL ||
    !/^postgresql:\/\/integration:[a-f0-9]{48}@127\.0\.0\.1:\d+\/cursos_integration\?schema=public$/.test(databaseUrl) ||
    !/^[a-f0-9]{64}$/.test(process.env.CURSOS_INTEGRATION_CONTAINER ?? '')) {
  throw new Error('Execute exclusivamente npm run test:integration, que cria o banco descartável.');
}

type Session = { id: string; token: string; cookie: string; login: string };
let server: Server;
let base: string;
let prisma: typeof import('../../src/config/database').prisma;
let owner: Session;
let viewer: Session;

async function req(path: string, method = 'GET', session?: Session, body?: object | FormData, extra?: Record<string,string>) {
  const headers: Record<string,string> = { ...extra };
  if (session) {
    headers.Authorization = 'Bearer ' + session.token;
    headers.Cookie = session.cookie;
  }
  const multipart = body instanceof FormData;
  if (body && !multipart) headers['Content-Type'] = 'application/json';
  return fetch(base + path, { method, headers, body: body ? multipart ? body : JSON.stringify(body) : undefined });
}
async function register(): Promise<Session> {
  const login = 'it_' + randomUUID().replaceAll('-', '');
  const password = 'Integration123!';
  const response = await req('/auth/register', 'POST', undefined, { login, password, confirmPassword: password, name: 'Estudante teste' });
  expect(response.status).toBe(201);
  const { data } = await response.json();
  const cookie = response.headers.get('set-cookie')?.split(';')[0];
  expect(cookie).toMatch(/^refreshToken=/);
  return { id: data.user.id, token: data.accessToken, cookie: cookie!, login };
}
async function createCourse(session: Session) {
  const response = await req('/courses', 'POST', session, { title: 'Curso ' + randomUUID(), isPublic: false });
  expect(response.status).toBe(201);
  return (await response.json()).data.id as string;
}
async function createLesson(session: Session, course: string, index = 0) {
  const form = new FormData();
  form.append('title', 'Aula de integração');
  form.append('orderIndex', String(index));
  // Fixture apenas para testar assinatura e entrega HTTP Range, não decodificação.
  const bytes = Uint8Array.from([0, 0, 0, 16, 102, 116, 121, 112, 105, 115, 111, 109, 0, 0, 0, 0]);
  form.append('video', new Blob([bytes], { type: 'video/mp4' }), 'test.mp4');
  const response = await req('/courses/' + course + '/lessons', 'POST', session, form);
  expect(response.status).toBe(201);
  return (await response.json()).data as { id: string; videoUrl: string };
}
beforeAll(async () => {
  const db = await import('../../src/config/database');
  prisma = db.prisma;
  const result = await prisma.$queryRaw<Array<{name:string}>>`SELECT current_database() AS name`;
  expect(result[0]?.name).toBe('cursos_integration');
  const { createApp } = await import('../../src/app');
  await new Promise<void>((resolve) => { server = createApp().listen(0, '127.0.0.1', resolve); });
  base = 'http://127.0.0.1:' + (server.address() as AddressInfo).port + '/api/v1';
});
beforeEach(async () => {
  owner = await register();
  viewer = await register();
});
afterAll(async () => {
  if (server) await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  await prisma?.$disconnect();
});

describe('Plataforma pessoal - contratos essenciais com PostgreSQL real', () => {
  it('impede atualizar campos protegidos do perfil', async () => {
    const response = await req('/auth/profile', 'PUT', owner, { name: 'Outro nome', login: 'alterado' });
    expect(response.status).toBe(400);
    expect(await prisma.user.findUnique({ where: { id: owner.id }, select: { login: true } })).toEqual({ login: owner.login });
  });

  it('permite upload e Range apenas a quem possui acesso ao curso privado', async () => {
    const course = await createCourse(owner);
    const lesson = await createLesson(owner, course);
    const mediaPath = lesson.videoUrl.replace(/^\/api\/v1/, '');
    expect((await req(mediaPath)).status).toBe(401);
    expect((await req(mediaPath, 'GET', viewer)).status).toBe(404);
    const range = await req(mediaPath, 'GET', owner, undefined, { Range: 'bytes=0-3' });
    expect(range.status).toBe(206);
    expect(range.headers.get('content-range')).toBe('bytes 0-3/16');
    expect((await range.arrayBuffer()).byteLength).toBe(4);
    const invalidRange = await req(mediaPath, 'GET', owner, undefined, { Range: 'bytes=32-40' });
    expect(invalidRange.status).toBe(416);
    expect((await req('/courses/' + course + '/share', 'POST', owner, { userId: viewer.id, permission: 'VIEW' })).status).toBe(200);
    expect((await req(mediaPath, 'GET', viewer)).status).toBe(200);
    expect((await req('/courses/' + course + '/lessons/' + lesson.id, 'DELETE', viewer)).status).toBe(403);
    expect((await req('/courses/' + course + '/share/' + viewer.id, 'DELETE', owner)).status).toBe(200);
    expect((await req(mediaPath, 'GET', viewer)).status).toBe(404);
  });

  it('não desfaz a conclusão ao salvar ou retroceder a posição e recalcula totais após CRUD', async () => {
    const course = await createCourse(owner);
    const first = await createLesson(owner, course);
    expect((await req('/lessons/' + first.id + '/progress', 'POST', owner, { watchedSeconds: 15 })).status).toBe(200);
    const [completion, position] = await Promise.all([
      req('/lessons/' + first.id + '/complete', 'POST', owner),
      req('/lessons/' + first.id + '/progress', 'POST', owner, { watchedSeconds: 0 }),
    ]);
    expect(completion.status).toBe(200);
    expect(position.status).toBe(200);
    const row = await prisma.lessonProgress.findUnique({ where: { userId_lessonId: { userId: owner.id, lessonId: first.id } } });
    expect(row).toMatchObject({ completed: true, watchedSeconds: 0 });
    expect(row?.completedAt).toBeInstanceOf(Date);
    const second = await createLesson(owner, course, 1);
    const response = await req('/courses/' + course + '/progress', 'GET', owner);
    expect(response.status).toBe(200);
    expect((await response.json()).data).toMatchObject({ totalLessons: 2, completedLessons: 1, progressPercent: 50 });
    expect((await req('/courses/' + course + '/lessons/' + second.id, 'DELETE', owner)).status).toBe(200);
    const final = await req('/courses/' + course + '/progress', 'GET', owner);
    expect((await final.json()).data).toMatchObject({ totalLessons: 1, completedLessons: 1, progressPercent: 100 });
  });

  it('recusa conteúdo incompatível e preserva o vídeo existente', async () => {
    const course = await createCourse(owner);
    const lesson = await createLesson(owner, course);
    const form = new FormData();
    form.append('video', new Blob(['not a video'], { type: 'video/mp4' }), 'invalid.mp4');
    const response = await req('/courses/' + course + '/lessons/' + lesson.id, 'PUT', owner, form);
    expect(response.status).toBe(415);
    const unchanged = await req('/courses/' + course + '/lessons/' + lesson.id, 'GET', owner);
    expect((await unchanged.json()).data.videoUrl).toBe(lesson.videoUrl);
    expect((await req(lesson.videoUrl.replace(/^\/api\/v1/, ''), 'GET', owner)).status).toBe(200);
  });

  it('não apaga mídia que outra aula ainda referencia', async () => {
    const course = await createCourse(owner);
    const first = await createLesson(owner, course);
    const row = await prisma.lesson.findUniqueOrThrow({ where: { id: first.id } });
    const second = await prisma.lesson.create({ data: {
      courseId: course, title: 'Referência legada', orderIndex: 1,
      videoUrl: row.videoUrl, videoStorageType: row.videoStorageType,
    } });
    expect((await req('/courses/' + course + '/lessons/' + first.id, 'DELETE', owner)).status).toBe(200);
    const response = await req('/media/lessons/' + second.id, 'GET', owner);
    expect(response.status).toBe(200);
    expect((await response.arrayBuffer()).byteLength).toBe(16);
  });

  it('preserva um vídeo válido durante substituições concorrentes', async () => {
    const course = await createCourse(owner);
    const lesson = await createLesson(owner, course);
    const replacement = (marker: number) => {
      const form = new FormData();
      const bytes = Uint8Array.from([0, 0, 0, 16, 102, 116, 121, 112, 105, 115, 111, 109, marker, 0, 0, 0]);
      form.append('video', new Blob([bytes], { type: 'video/mp4' }), 'replacement.mp4');
      return req('/courses/' + course + '/lessons/' + lesson.id, 'PUT', owner, form);
    };
    const results = await Promise.all([replacement(1), replacement(2)]);
    expect(results.some((response) => response.status === 200)).toBe(true);
    for (const response of results) expect([200, 409]).toContain(response.status);
    const current = await req('/media/lessons/' + lesson.id, 'GET', owner);
    expect(current.status).toBe(200);
    const bytes = new Uint8Array(await current.arrayBuffer());
    expect(bytes).toHaveLength(16);
    expect([1, 2]).toContain(bytes[12]);
  });

  it('consome um refresh token uma única vez mesmo com requisições simultâneas', async () => {
    const session = await register();
    const responses = await Promise.all([req('/auth/refresh', 'POST', session), req('/auth/refresh', 'POST', session)]);
    expect(responses.map((r) => r.status).sort()).toEqual([200, 401]);
    const tokens = await prisma.refreshToken.findMany({ where: { userId: session.id } });
    expect(tokens).toHaveLength(2);
  });
  it('limita uploads por conta sem bloquear outra conta no mesmo IP', async () => {
    for (let i = 0; i < 10; i++) {
      const invalid = await req('/courses', 'POST', owner, { title: '' });
      expect(invalid.status).toBe(400);
    }
    expect((await req('/courses', 'POST', owner, { title: 'Limitado' })).status).toBe(429);
    await createCourse(viewer);
  });

  it('limita chamadas de progresso mesmo antes da autenticação', async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 31; i++) {
      const response = await req('/lessons/' + randomUUID() + '/progress', 'POST', undefined, { watchedSeconds: 1 });
      statuses.push(response.status);
    }
    expect(statuses).toContain(401);
    expect(statuses[30]).toBe(429);
    expect(statuses.every((status) => status === 401 || status === 429)).toBe(true);
  });
});
