// Repository de Lessons

import { prisma } from '../../config/database';
import { getStorageProvider } from '../../config/storage';
import { storageKeyFromUrl } from '../../utils/storage/keys';
import type { ReorderLessonsDTO } from './lesson.types';
import { courseEditAccess } from '../courses/course-status';

export const lessonRepository = {
  // Listar aulas do curso
  async findByCourse(courseId: string) {
    return prisma.lesson.findMany({
      where: { courseId },
      orderBy: [{ orderIndex: 'asc' }, { id: 'asc' }],
    });
  },

  // Buscar aula por ID
  async findById(lessonId: string) {
    return prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { course: true },
    });
  },

  async findByIdWithProgress(lessonId: string, userId: string) {
    const lesson = await prisma.lesson.findUnique({
      where: { id: lessonId },
      include: { course: true, progresses: { where: { userId } } },
    });
    if (!lesson) return null;
    const { progresses, ...lessonData } = lesson;
    return { ...lessonData, progress: progresses[0] ?? undefined };
  },

  // Criar aula
  async create(
    courseId: string,
    userId: string,
    data: {
      title: string;
      description?: string;
      videoUrl?: string;
      videoStorageType?: 'LOCAL' | 'S3';
      durationSeconds?: number | null;
      orderIndex: number;
    }
  ) {
    return prisma.lesson.create({
      data: {
        course: { connect: { id: courseId, ...courseEditAccess(userId) } },
        ...data,
        videoUrl: data.videoUrl || '',
      },
    });
  },

  // Atualizar aula
  async update(
    lessonId: string,
    courseId: string,
    userId: string,
    data: {
      title?: string;
      description?: string;
      videoUrl?: string;
      videoStorageType?: 'LOCAL' | 'S3';
      durationSeconds?: number | null;
      orderIndex?: number;
    },
    expectedMedia: { videoUrl: string; videoStorageType: 'LOCAL' | 'S3' }
  ) {
    return prisma.lesson.update({
      where: {
        id: lessonId,
        courseId,
        course: courseEditAccess(userId),
        ...(data.videoUrl !== undefined ? expectedMedia : {}),
      },
      data,
    });
  },

  // Deletar aula
  async delete(lessonId: string, courseId: string, userId: string) {
    return prisma.lesson.delete({
      where: { id: lessonId, courseId, course: courseEditAccess(userId) },
    });
  },

  // Reordenar aulas (transação)
  async reorder(courseId: string, lessons: ReorderLessonsDTO['lessons']) {
    return prisma.$transaction(
      lessons.map((l) =>
        prisma.lesson.update({
          where: { id: l.id, courseId },
          data: { orderIndex: l.orderIndex },
        })
      )
    );
  },

  async deleteVideo(videoUrl: string | null, videoStorageType: 'LOCAL' | 'S3') {
    if (!videoUrl) return;
    try {
      // Nunca apagar arquivo ainda referenciado, inclusive por aulas legadas.
      if (await prisma.lesson.count({ where: { videoUrl, videoStorageType } })) return;
      const local = videoStorageType === 'LOCAL';
      const storage = getStorageProvider(local ? 'local' : 's3');
      const key = storageKeyFromUrl(videoUrl, storage.getUrl(''), 'videos', local);
      if (!key) {
        console.warn('Vídeo antigo não reconhecido para limpeza');
        return;
      }
      await storage.delete(key);
    } catch {
      console.warn('Falha ao remover vídeo antigo; limpeza pendente');
    }
  },
};
