// Service de Courses

import { courseRepository } from './course.repository';
import { getStorageProvider } from '../../config/storage';
import { AppError, sanitizeFileName } from '../../utils/helpers';
import type { CreateCourseDTO, UpdateCourseDTO, ShareCourseDTO } from './course.types';

export class CourseService {
  private storage = getStorageProvider();

  // Listar cursos
  async list(userId: string, query: any) {
    return courseRepository.findMany(userId, query);
  }

  // Catálogo público
  async listPublic(query: {
    page?: number;
    limit?: number;
    search?: string;
    sort?: 'recent' | 'title';
  }) {
    return courseRepository.findPublic(query);
  }

  // Detalhe público (sem URLs de vídeo)
  async getPublicById(courseId: string) {
    const course = await courseRepository.findPublicById(courseId);
    if (!course) {
      throw new AppError('Curso não encontrado', 404);
    }
    return { ...course, lessonsCount: course.lessons.length };
  }

  // Buscar curso por ID
  async getById(courseId: string, userId: string) {
    const course = await courseRepository.findById(courseId, userId);
    if (!course) {
      throw new AppError('Curso não encontrado', 404);
    }

    // Verificar acesso
    const hasAccess =
      course.isOwner || course.permission === 'VIEW' || course.permission === 'EDIT';
    if (!hasAccess) {
      throw new AppError('Sem acesso a este curso', 403);
    }

    return course;
  }

  // Criar curso
  async create(userId: string, data: CreateCourseDTO, thumbnailFile?: Express.Multer.File) {
    let thumbnailUrl: string | undefined;

    if (thumbnailFile) {
      const key = `thumbnails/${userId}/${crypto.randomUUID()}-${sanitizeFileName(thumbnailFile.originalname)}`;
      thumbnailUrl = await this.storage.save(thumbnailFile.buffer, key, {
        contentType: thumbnailFile.mimetype,
      });
    }

    return courseRepository.create(userId, { ...data, thumbnailUrl });
  }

  // Atualizar curso
  async update(
    courseId: string,
    userId: string,
    data: UpdateCourseDTO,
    thumbnailFile?: Express.Multer.File
  ) {
    // Verifica permissão de edição
    const canEdit = await courseRepository.canEdit(courseId, userId);
    if (!canEdit) {
      throw new AppError('Sem permissão para editar este curso', 403);
    }

    const { removeThumbnail, ...courseData } = data;
    let thumbnailUrl: string | null | undefined;

    if (thumbnailFile) {
      // Deleta thumbnail antigo
      const oldCourse = await courseRepository.findById(courseId, userId);
      if (oldCourse?.thumbnailUrl) {
        await courseRepository.deleteThumbnail(oldCourse.thumbnailUrl);
      }

      const key = `thumbnails/${courseId}/${crypto.randomUUID()}-${sanitizeFileName(thumbnailFile.originalname)}`;
      thumbnailUrl = await this.storage.save(thumbnailFile.buffer, key, {
        contentType: thumbnailFile.mimetype,
      });
    } else if (removeThumbnail) {
      const oldCourse = await courseRepository.findById(courseId, userId);
      if (oldCourse?.thumbnailUrl) {
        await courseRepository.deleteThumbnail(oldCourse.thumbnailUrl);
      }
      thumbnailUrl = null;
    }

    return courseRepository.update(courseId, { ...courseData, thumbnailUrl });
  }

  // Deletar curso
  async delete(courseId: string, userId: string) {
    const isOwner = await courseRepository.isOwner(courseId, userId);
    if (!isOwner) {
      throw new AppError('Apenas o dono pode deletar o curso', 403);
    }

    // Deleta thumbnail
    const course = await courseRepository.findById(courseId, userId);
    for (const lesson of course?.lessons ?? []) {
      if (lesson.videoUrl) await courseRepository.deleteThumbnail(lesson.videoUrl);
    }
    if (course?.thumbnailUrl) {
      await courseRepository.deleteThumbnail(course.thumbnailUrl);
    }

    return courseRepository.delete(courseId);
  }

  // Compartilhar curso
  async share(courseId: string, ownerId: string, data: ShareCourseDTO) {
    const isOwner = await courseRepository.isOwner(courseId, ownerId);
    if (!isOwner) {
      throw new AppError('Apenas o dono pode compartilhar o curso', 403);
    }

    // Não pode compartilhar com o próprio dono
    if (data.userId === ownerId) {
      throw new AppError('Não é possível compartilhar com você mesmo', 400);
    }

    if (!(await courseRepository.userExists(data.userId))) {
      throw new AppError('Usuário não encontrado', 404);
    }

    return courseRepository.share(courseId, data.userId, data.permission);
  }

  // Remover compartilhamento
  async unshare(courseId: string, ownerId: string, userId: string) {
    const isOwner = await courseRepository.isOwner(courseId, ownerId);
    if (!isOwner) {
      throw new AppError('Apenas o dono pode remover compartilhamento', 403);
    }

    return courseRepository.unshare(courseId, userId);
  }

  // Listar compartilhamentos
  async getShares(courseId: string, userId: string) {
    const isOwner = await courseRepository.isOwner(courseId, userId);
    if (!isOwner) {
      throw new AppError('Apenas o dono pode ver compartilhamentos', 403);
    }

    return courseRepository.getShares(courseId);
  }
}

export const courseService = new CourseService();
