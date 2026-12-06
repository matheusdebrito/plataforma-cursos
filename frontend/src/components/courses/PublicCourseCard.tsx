import { Link } from 'react-router-dom';
import { ArrowRight, Play } from 'lucide-react';
import { Avatar } from '../ui';
import { CourseCover } from './CourseCover';
import type { PublicCourse } from '../../types';

export const PublicCourseCard = ({ course }: { course: PublicCourse }) => (
  <article className="card course">
    <Link to={`/cursos/${course.id}`} aria-label={`Ver ${course.title}`}>
      <CourseCover title={course.title} thumbnailUrl={course.thumbnailUrl} />
    </Link>
    <div className="course-body">
      <h3>
        <Link to={`/cursos/${course.id}`}>{course.title}</Link>
      </h3>
      <p>{course.description || 'Sem descrição.'}</p>

      <div className="meta">
        <span>
          <Play className="icon" />
          {course.lessonsCount} aulas
        </span>
      </div>

      <div className="card-bottom">
        <small className="flex items-center gap-2">
          <Avatar name={course.owner.name || course.owner.login} size="xs" />
          {course.owner.name || course.owner.login}
        </small>
        <Link to={`/cursos/${course.id}`} className="text-link">
          Ver curso <ArrowRight className="icon" />
        </Link>
      </div>
    </div>
  </article>
);
