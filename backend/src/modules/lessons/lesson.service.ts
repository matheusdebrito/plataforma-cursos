// Service de Lessons

import { Prisma } from '@prisma/client';
import { lessonRepository } from './lesson.repository';
import { courseRepository } from '../courses/course.repository';
import { getStorageProvider } from '../../config/storage';
import { AppError } from '../../utils/helpers';
import { mediaExtensions } from '../../middlewares/upload-content';
import { env } from '../../config/env';
import type { CreateLessonDTO, UpdateLessonDTO, ReorderLessonsDTO } from './lesson.types';

export class LessonService {
  private storage = getStorageProvider();

  // Listar aulas
  async list(courseId: string, userId: string) {
    // Verifica acesso ao curso
    const hasAccess =
      (await courseRepository.canEdit(courseId, userId)) ||
      (await this.canViewCourse(courseId, userId));
    if (!hasAccess) {
      throw new AppError('Sem acesso a este curso', 403);
    }

    return lessonRepository.findByCourse(courseId);
  }

  // Buscar aula por ID
  async getById(courseId: string, lessonId: string, userId: string) {
    const lesson = await lessonRepository.findByIdWithProgress(lessonId, userId);
    if (!lesson || lesson.courseId !== courseId) {
      throw new AppError('Aula não encontrada', 404);
    }

    const hasAccess = await this.canViewCourse(lesson.courseId, userId);
    if (!hasAccess) {
      throw new AppError('Sem acesso a esta aula', 403);
    }

    return lesson;
  }

  // Criar aula
  async create(
    courseId: string,
    userId: string,
    data: CreateLessonDTO,
    videoFile?: Express.Multer.File
  ) {
    const canEdit = await courseRepository.canEdit(courseId, userId);
    if (!canEdit) {
      throw new AppError('Sem permissão para criar aulas neste curso', 403);
    }

    let videoUrl: string | undefined;
    let videoStorageType: 'LOCAL' | 'S3' = 'LOCAL';

    if (!videoFile) {
      throw new AppError('O vídeo da aula é obrigatório', 400);
    }

    if (videoFile) {
      const key = `videos/${courseId}/${crypto.randomUUID()}${mediaExtensions[videoFile.mimetype]}`;
      videoUrl = await this.storage.saveFromPath(videoFile.path, key, {
        contentType: videoFile.mimetype,
      });
      videoStorageType = env.STORAGE_TYPE === 's3' ? 'S3' : 'LOCAL';
    }

    return lessonRepository
      .create(courseId, userId, { ...data, videoUrl, videoStorageType })
      .catch(async (error: unknown) => {
        if (
          error instanceof Prisma.PrismaClientKnownRequestError &&
          ['P2025', 'P2003'].includes(error.code)
        ) {
          if (videoUrl) await lessonRepository.deleteVideo(videoUrl, videoStorageType);
          throw new AppError('Curso removido ou acesso revogado durante o upload', 409);
        }
        throw error;
      });
  }

  // Atualizar aula
  async update(
    courseId: string,
    lessonId: string,
    userId: string,
    data: UpdateLessonDTO,
    videoFile?: Express.Multer.File
  ) {
    const lesson = await lessonRepository.findById(lessonId);
    if (!lesson || lesson.courseId !== courseId) {
      throw new AppError('Aula não encontrada', 404);
    }

    const canEdit = await courseRepository.canEdit(lesson.courseId, userId);
    if (!canEdit) {
      throw new AppError('Sem permissão para editar esta aula', 403);
    }

    if (!videoFile && Object.keys(data).length === 0)
      throw new AppError('Informe ao menos um campo', 400);
    let videoUrl: string | undefined;
    let videoStorageType: 'LOCAL' | 'S3' | undefined;

    if (videoFile) {
      const key = `videos/${lesson.courseId}/${crypto.randomUUID()}${mediaExtensions[videoFile.mimetype]}`;
      videoUrl = await this.storage.saveFromPath(videoFile.path, key, {
        contentType: videoFile.mimetype,
      });
      videoStorageType = env.STORAGE_TYPE === 's3' ? 'S3' : 'LOCAL';
    }

    const updated = await lessonRepository
      .update(
        lessonId,
        courseId,
        userId,
        {
          ...data,
          videoUrl,
          videoStorageType,
          ...(videoFile ? { durationSeconds: null } : {}),
        },
        { videoUrl: lesson.videoUrl, videoStorageType: lesson.videoStorageType }
      )
      .catch(async (error: unknown) => {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
          if (videoUrl && videoStorageType)
            await lessonRepository.deleteVideo(videoUrl, videoStorageType);
          throw new AppError('Aula alterada durante a edição ou acesso revogado', 409);
        }
        throw error;
      });
    if (videoUrl && lesson.videoUrl && videoUrl !== lesson.videoUrl) {
      await lessonRepository.deleteVideo(lesson.videoUrl, lesson.videoStorageType);
    }
    return updated;
  }

  // Deletar aula
  async delete(courseId: string, lessonId: string, userId: string) {
    const lesson = await lessonRepository.findById(lessonId);
    if (!lesson || lesson.courseId !== courseId) {
      throw new AppError('Aula não encontrada', 404);
    }

    const canEdit = await courseRepository.canEdit(lesson.courseId, userId);
    if (!canEdit) {
      throw new AppError('Sem permissão para deletar esta aula', 403);
    }

    const deleted = await lessonRepository.delete(lessonId, courseId, userId);
    if (deleted.videoUrl)
      await lessonRepository.deleteVideo(deleted.videoUrl, deleted.videoStorageType);
    return deleted;
  }

  // Reordenar aulas
  async reorder(courseId: string, userId: string, data: ReorderLessonsDTO) {
    const canEdit = await courseRepository.canEdit(courseId, userId);
    if (!canEdit) {
      throw new AppError('Sem permissão para reordenar aulas', 403);
    }

    // Verifica se todas as aulas pertencem ao curso
    const lessonIds = data.lessons.map((l) => l.id);
    const positions = data.lessons.map((l) => l.orderIndex);
    if (
      new Set(lessonIds).size !== lessonIds.length ||
      new Set(positions).size !== positions.length
    ) {
      throw new AppError('Aulas e posições não podem se repetir na reordenação', 400);
    }
    const lessons = await lessonRepository.findByCourse(courseId);
    const lessonIdsInCourse = new Set(lessons.map((l) => l.id));

    for (const id of lessonIds) {
      if (!lessonIdsInCourse.has(id)) {
        throw new AppError(`Aula ${id} não pertence a este curso`, 400);
      }
    }

    return lessonRepository.reorder(courseId, data.lessons);
  }

  // Verificar se pode visualizar curso
  private async canViewCourse(courseId: string, userId: string): Promise<boolean> {
    const course = await courseRepository.findById(courseId, userId);
    return !!course;
  }
}

export const lessonService = new LessonService();
