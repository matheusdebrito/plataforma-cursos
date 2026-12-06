import { Link } from 'react-router-dom';
import { ArrowRight, Globe2, Play } from 'lucide-react';
import { Avatar, Badge } from '../ui';
import { CourseCover } from './CourseCover';
import type { Course } from '../../types';

export const CourseCard = ({ course }: { course: Course }) => {
  const progress = course.progress?.progressPercent ?? 0;
  return (
    <article className="card course">
      <Link to={`/courses/${course.id}`} aria-label={`Ver ${course.title}`}>
        <CourseCover title={course.title} thumbnailUrl={course.thumbnailUrl} />
      </Link>
      <div className="course-body">
        <div className="flex flex-wrap gap-1.5">
          {!course.isOwner && (
            <Badge variant={course.permission === 'EDIT' ? 'warning' : 'secondary'}>
              {course.permission === 'EDIT' ? 'Editor' : 'Aluno'}
            </Badge>
          )}
          {course.isPublic && <Badge variant="outline">Público</Badge>}
        </div>

        <h3>
          <Link to={`/courses/${course.id}`}>{course.title}</Link>
        </h3>
        <p>{course.description || 'Sem descrição.'}</p>

        <div className="meta">
          <span>
            <Play className="icon" />
            {course.lessonsCount} aulas
          </span>
          <span>
            <Globe2 className="icon" />
            {course.isPublic ? 'Público' : 'Privado'}
          </span>
        </div>

        {progress > 0 && (
          <div>
            <div className="progress-row">
              <span>Seu progresso</span>
              <strong>{Math.round(progress)}%</strong>
            </div>
            <div className="progress">
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        <div className="card-bottom">
          <small className="flex items-center gap-2">
            <Avatar name={course.owner.name || course.owner.login} size="xs" />
            {course.owner.name || course.owner.login}
          </small>
          <Link to={`/courses/${course.id}`} className="text-link">
            {course.isOwner ? 'Gerenciar' : 'Ver curso'} <ArrowRight className="icon" />
          </Link>
        </div>
      </div>
    </article>
  );
};
