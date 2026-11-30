// Seed do banco de dados

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed...');

  if (process.env.NODE_ENV !== 'development' || process.env['ALLOW_DEMO_SEED'] !== '1') {
    throw new Error('Seed de demonstração bloqueado. Use somente banco descartável e opt-in explícito.');
  }
  const adminSecret = process.env['SEED_ADMIN_PASSWORD'];
  const demoSecret = process.env['SEED_DEMO_PASSWORD'];
  if (!adminSecret || adminSecret.length < 12 || !demoSecret || demoSecret.length < 12) {
    throw new Error('Defina senhas de demonstração distintas com pelo menos 12 caracteres.');
  }
  if (adminSecret === demoSecret) throw new Error('As senhas de demonstração devem ser distintas.');
  // Nunca apagar registros existentes. Fixtures são opcionais e não devem ser usadas em produção.

  // Usuário admin
  const adminPassword = await bcrypt.hash(adminSecret, 12);
  const admin = await prisma.user.upsert({
    where: { login: 'admin' },
    update: {},
    create: {
      login: 'admin',
      passwordHash: adminPassword,
      name: 'Administrador',
    },
  });
  console.log('✅ Admin criado:', admin.login);

  // Usuário demo
  const demoPassword = await bcrypt.hash(demoSecret, 12);
  const demo = await prisma.user.upsert({
    where: { login: 'demo' },
    update: {},
    create: {
      login: 'demo',
      passwordHash: demoPassword,
      name: 'Usuário Demo',
    },
  });
  console.log('✅ Demo criado:', demo.login);

  // Curso de exemplo
  const existing = await prisma.course.findFirst({ where: { ownerId: admin.id, title: 'Introdução ao TypeScript' }, include: { lessons: true } });
  const course = existing ?? await prisma.course.create({
    data: {
      title: 'Introdução ao TypeScript',
      description: 'Curso completo de TypeScript do básico ao avançado',
      ownerId: admin.id,
      isPublic: true,
      lessons: {
        create: [
          {
            title: '1. O que é TypeScript?',
            description: 'Introdução e benefícios do TypeScript',
            videoUrl: '/uploads/videos/intro-ts.mp4',
            videoStorageType: 'LOCAL',
            durationSeconds: 600,
            orderIndex: 0,
          },
          {
            title: '2. Tipos Básicos',
            description: 'string, number, boolean, array, tuple',
            videoUrl: '/uploads/videos/tipos-basicos.mp4',
            videoStorageType: 'LOCAL',
            durationSeconds: 900,
            orderIndex: 1,
          },
          {
            title: '3. Interfaces e Types',
            description: 'Diferença entre interface e type alias',
            videoUrl: '/uploads/videos/interfaces-types.mp4',
            videoStorageType: 'LOCAL',
            durationSeconds: 1200,
            orderIndex: 2,
          },
        ],
      },
    },
    include: { lessons: true },
  });
  console.log('✅ Curso criado:', course.title, `(${course.lessons.length} aulas)`);

  // Compartilhar curso com demo
  await prisma.courseShare.upsert({
    where: { courseId_userId: { courseId: course.id, userId: demo.id } },
    update: {},
    create: {
      courseId: course.id,
      userId: demo.id,
      permission: 'VIEW',
    },
  });
  console.log('✅ Curso compartilhado com demo');

  console.log('🎉 Seed concluído!');
}

main()
  .catch(e => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });