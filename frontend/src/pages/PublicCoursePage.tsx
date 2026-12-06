import { Link, useParams } from 'react-router-dom';
import { CheckCircle, ChevronRight, Clock, Play, Users } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { usePublicCourse } from '../hooks/useApi';
import { Badge, Spinner } from '../components/ui';
import { CourseCover } from '../components/courses';
import { PublicLayout } from '../components/layout/PublicLayout';
import { formatDuration, formatRelativeTime } from '../utils';

export const PublicCoursePage = () => {
  const { id } = useParams<{ id: string }>();
  const { isAuthenticated } = useAuth();
  const { data: course, isLoading, error } = usePublicCourse(id ?? '');

  if (isLoading) {
    return (
      <PublicLayout active="cursos">
        <div className="flex min-h-64 items-center justify-center">
          <Spinner size="lg" />
        </div>
      </PublicLayout>
    );
  }

  if (error || !course) {
    return (
      <PublicLayout active="cursos">
        <div className="wrap section">
          <div className="card empty">
            <h2>Curso não encontrado</h2>
            <p>Este curso não existe ou não está publicado.</p>
            <Link to="/cursos" className="btn primary">
              Ver catálogo
            </Link>
          </div>
        </div>
      </PublicLayout>
    );
  }

  const accessLink = isAuthenticated
    ? { to: `/courses/${course.id}`, label: 'Acessar curso' }
    : { to: '/login', label: 'Entrar para acessar' };

  return (
    <PublicLayout active="cursos">
      <div className="wrap">
        <div className="page-head">
          <div className="breadcrumbs">
            <Link to="/">Início</Link>
            <ChevronRight className="icon" />
            <Link to="/cursos">Cursos</Link>
            <ChevronRight className="icon" />
            <span>{course.title}</span>
          </div>
        </div>

        <div className="detail-layout">
          <div className="detail-main">
            <div className="flex flex-wrap gap-1.5">
              <Badge variant="secondary">Público</Badge>
            </div>
            <h1>{course.title}</h1>
            <p>{course.description || 'Este curso ainda não possui descrição.'}</p>

            <div className="meta">
              <span>
                <Play className="icon" />
                {course.lessonsCount} {course.lessonsCount === 1 ? 'aula' : 'aulas'}
              </span>
              <span>
                <Clock className="icon" />
                Atualizado {formatRelativeTime(course.updatedAt)}
              </span>
            </div>

            <div className="person">
              <span className="avatar">
                {course.owner.name?.charAt(0) || course.owner.login.charAt(0)}
              </span>
              <div>
                <strong className="text-[13px]">{course.owner.name || course.owner.login}</strong>
                <br />
                <small>Criador do curso</small>
              </div>
            </div>

            <div className="detail-box" style={{ padding: 0 }}>
              <h2>Conteúdo do curso</h2>
              <p className="small" style={{ marginBottom: 12 }}>
                {course.lessons.length}{' '}
                {course.lessons.length === 1 ? 'aula no currículo' : 'aulas no currículo'}
              </p>

              {course.lessons.length === 0 ? (
                <div className="card empty">
                  <span className="stat-icon">
                    <Play className="icon" />
                  </span>
                  <h3>Nenhuma aula publicada</h3>
                  <p>O criador ainda não adicionou aulas a este curso.</p>
                </div>
              ) : (
                <div className="module">
                  {course.lessons.map((lesson, index) => (
                    <div className="module-row" key={lesson.id}>
                      <span className="small">{index + 1}</span>
                      <span className="truncate text-text-primary">{lesson.title}</span>
                      <small>
                        {lesson.durationSeconds
                          ? formatDuration(lesson.durationSeconds)
                          : 'Duração não informada'}
                      </small>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <aside className="card detail-summary">
            <CourseCover title={course.title} thumbnailUrl={course.thumbnailUrl} />
            <div className="card-pad">
              <h2 style={{ fontSize: 22 }}>Comece sua jornada</h2>
              <p>
                {isAuthenticated
                  ? 'Este curso está disponível na sua área. Acesse para assistir às aulas.'
                  : 'Entre na sua conta para acessar as aulas e acompanhar seu progresso.'}
              </p>

              <Link
                to={accessLink.to}
                state={
                  isAuthenticated ? undefined : { from: { pathname: `/courses/${course.id}` } }
                }
                className="btn primary block"
              >
                <Play className="icon" />
                {accessLink.label}
              </Link>

              <div className="check-list">
                <div>
                  <CheckCircle className="icon" />
                  {course.lessonsCount} {course.lessonsCount === 1 ? 'aula' : 'aulas'} no curso
                </div>
                <div>
                  <Users className="icon" />
                  Criado por {course.owner.name || course.owner.login}
                </div>
                <div>
                  <CheckCircle className="icon" />
                  Progresso acompanhado na sua conta
                </div>
              </div>

              <small>O acesso às aulas é validado pelo servidor.</small>
            </div>
          </aside>
        </div>

        <div style={{ height: 48 }} />
      </div>
    </PublicLayout>
  );
};
