import { env } from '../../config/env';

type LessonMedia = { id: string; videoUrl: string; updatedAt: Date };
type CourseMedia = {
  id: string;
  thumbnailUrl: string | null;
  updatedAt: Date;
  lessons?: LessonMedia[];
};

// O banco continua armazenando referências de storage; a API nunca depende
// de expor a pasta de uploads para reproduzir ou exibir a mídia.
function mediaUrl(kind: 'lessons' | 'courses', id: string, updatedAt: Date) {
  return `${env.API_PREFIX}/media/${kind}/${id}?v=${updatedAt.getTime()}`;
}

export function presentLesson<T extends LessonMedia>(lesson: T) {
  return {
    ...lesson,
    videoUrl: lesson.videoUrl ? mediaUrl('lessons', lesson.id, lesson.updatedAt) : '',
  };
}

export function presentCourse<T extends CourseMedia>(course: T) {
  return {
    ...course,
    thumbnailUrl: course.thumbnailUrl ? mediaUrl('courses', course.id, course.updatedAt) : null,
    ...(course.lessons ? { lessons: course.lessons.map(presentLesson) } : {}),
  };
}
