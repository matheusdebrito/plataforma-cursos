// Seed do banco de dados

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed...');

  // Limpar dados existentes (apenas dev)
  if (process.env.NODE_ENV === 'development') {
    await prisma.lessonProgress.deleteMany();
    await prisma.courseProgress.deleteMany();
    await prisma.refreshToken.deleteMany();
    await prisma.lesson.deleteMany();
    await prisma.courseShare.deleteMany();
    await prisma.course.deleteMany();
    await prisma.user.deleteMany();
  }

  // Usuário admin
  const adminPassword = await bcrypt.hash('admin123', 12);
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
  const demoPassword = await bcrypt.hash('demo123', 12);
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
  const course = await prisma.course.create({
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
  await prisma.courseShare.create({
    data: {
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