// Service de Courses

import { Prisma } from '@prisma/client';
import { courseRepository } from './course.repository';
import { getStorageProvider } from '../../config/storage';
import { AppError } from '../../utils/helpers';
import { mediaExtensions } from '../../middlewares/upload-content';
import { lessonRepository } from '../lessons/lesson.repository';
import type { CreateCourseDTO, UpdateCourseDTO, ShareCourseDTO } from './course.types';

export class CourseService {
  private storage = getStorageProvider();

  // Listar cursos
  async list(userId: string, query: any) {
    return courseRepository.findMany(userId, query);
  }

  async summary(userId: string) {
    return courseRepository.summary(userId);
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
      const key = `thumbnails/${userId}/${crypto.randomUUID()}${mediaExtensions[thumbnailFile.mimetype]}`;
      thumbnailUrl = await this.storage.saveFromPath(thumbnailFile.path, key, {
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

    if (!thumbnailFile && Object.keys(data).length === 0)
      throw new AppError('Informe ao menos um campo', 400);
    const { removeThumbnail, ...courseData } = data;
    const oldCourse = await courseRepository.findById(courseId, userId);
    if (!oldCourse) throw new AppError('Curso não encontrado', 404);
    if (
      !oldCourse.isOwner &&
      courseData.isPublic !== undefined &&
      courseData.isPublic !== oldCourse.isPublic
    ) {
      throw new AppError('Apenas o dono pode alterar a visibilidade', 403);
    }
    // Um editor nunca deve reenviar a visibilidade antiga durante uma edição concorrente.
    if (!oldCourse.isOwner) delete courseData.isPublic;
    let thumbnailUrl: string | null | undefined;
    if (thumbnailFile) {
      const key = `thumbnails/${courseId}/${crypto.randomUUID()}${mediaExtensions[thumbnailFile.mimetype]}`;
      thumbnailUrl = await this.storage.saveFromPath(thumbnailFile.path, key, {
        contentType: thumbnailFile.mimetype,
      });
    } else if (removeThumbnail) {
      thumbnailUrl = null;
    }
    // Só remover o objeto anterior quando o banco confirmar a nova referência.
    const updated = await courseRepository
      .update(courseId, userId, { ...courseData, thumbnailUrl }, oldCourse.thumbnailUrl)
      .catch(async (error: unknown) => {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2025') {
          if (thumbnailUrl) await courseRepository.deleteThumbnail(thumbnailUrl);
          throw new AppError('Curso alterado durante a edição ou acesso revogado', 409);
        }
        // Em falha de resultado incerto, não apagar arquivo que pode estar referenciado.
        throw error;
      });
    if (
      thumbnailUrl !== undefined &&
      oldCourse.thumbnailUrl &&
      oldCourse.thumbnailUrl !== thumbnailUrl
    ) {
      await courseRepository.deleteThumbnail(oldCourse.thumbnailUrl);
    }
    return updated;
  }

  // Deletar curso
  async delete(courseId: string, userId: string) {
    const isOwner = await courseRepository.isOwner(courseId, userId);
    if (!isOwner) {
      throw new AppError('Apenas o dono pode deletar o curso', 403);
    }

    const course = await courseRepository.findById(courseId, userId);
    const deleted = await courseRepository.delete(courseId, userId);
    // O banco foi atualizado: falha de cleanup deixa órfão, não vídeo perdido.
    for (const lesson of course?.lessons ?? []) {
      await lessonRepository.deleteVideo(lesson.videoUrl, lesson.videoStorageType);
    }
    if (deleted.thumbnailUrl) await courseRepository.deleteThumbnail(deleted.thumbnailUrl);
    return deleted;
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
