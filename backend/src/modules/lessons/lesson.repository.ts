// Repository de Lessons

import { prisma } from '../../config/database';
import { getStorageProvider } from '../../config/storage';
import type { ReorderLessonsDTO } from './lesson.types';

export const lessonRepository = {
  // Listar aulas do curso
  async findByCourse(courseId: string) {
    return prisma.lesson.findMany({
      where: { courseId },
      orderBy: { orderIndex: 'asc' },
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
    data: {
      title: string;
      description?: string;
      videoUrl?: string;
      videoStorageType?: 'LOCAL' | 'S3';
      durationSeconds?: number;
      orderIndex: number;
    }
  ) {
    return prisma.lesson.create({
      data: {
        courseId,
        ...data,
        videoUrl: data.videoUrl || '',
      },
    });
  },

  // Atualizar aula
  async update(
    lessonId: string,
    data: {
      title?: string;
      description?: string;
      videoUrl?: string;
      videoStorageType?: 'LOCAL' | 'S3';
      durationSeconds?: number;
      orderIndex?: number;
    }
  ) {
    return prisma.lesson.update({
      where: { id: lessonId },
      data,
    });
  },

  // Deletar aula
  async delete(lessonId: string) {
    return prisma.lesson.delete({ where: { id: lessonId } });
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

  // Deletar vídeo antigo
  async deleteVideo(videoUrl: string | null, _videoStorageType: 'LOCAL' | 'S3') {
    if (!videoUrl) return;
    const storage = getStorageProvider();
    try {
      const key = this.extractKeyFromUrl(videoUrl);
      await storage.delete(key);
    } catch {
      // Ignora erro
    }
  },

  // Extrair key da URL
  extractKeyFromUrl(url: string): string {
    const storage = getStorageProvider();
    const baseUrl = storage.getUrl('');
    if (url.startsWith(baseUrl)) {
      return url.slice(baseUrl.length).replace(/^\//, '');
    }
    return url;
  },
};
