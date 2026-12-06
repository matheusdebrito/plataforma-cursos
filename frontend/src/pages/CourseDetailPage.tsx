import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle,
  ChevronRight,
  Clock,
  Edit,
  Globe2,
  Lock,
  MoreVertical,
  Play,
  Plus,
  Share2,
  Trash2,
  Users,
} from 'lucide-react';
import { useCourse, useDeleteCourse } from '../hooks/useApi';
import { Avatar, Badge, Dropdown, Spinner } from '../components/ui';
import { CourseCover } from '../components/courses';
import { formatDuration, formatRelativeTime } from '../utils';

export const CourseDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: course, isLoading, error } = useCourse(id!);
  const deleteCourse = useDeleteCourse();

  const isOwner = course?.isOwner;
  const canEdit = course?.permission === 'EDIT' || isOwner || false;

  const handleDelete = async () => {
    if (!confirm('Tem certeza que deseja deletar este curso? Esta ação não pode ser desfeita.'))
      return;
    try {
      await deleteCourse.mutateAsync(id!);
      navigate('/');
    } catch (err) {
      console.error('Erro ao deletar curso:', err);
      alert('Erro ao deletar curso. Tente novamente.');
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="card empty">
        <h2>Curso não encontrado</h2>
        <p>O curso que você procura não existe ou foi removido.</p>
        <Link to="/" className="btn primary">
          Voltar à visão geral
        </Link>
      </div>
    );
  }

  const progress = course.progress;
  const lessons = course.lessons ?? [];
  const firstLesson = lessons[0];
  const continueLesson = progress?.lastLesson ?? firstLesson;
  const coursePercent = progress?.progressPercent ?? 0;

  return (
    <div>
      <div className="breadcrumbs">
        <Link to="/">Visão geral</Link>
        <ChevronRight className="icon" />
        <span>{course.title}</span>
      </div>

      <div className="detail-layout">
        <div className="detail-main">
          <div className="flex flex-wrap gap-1.5">
            {course.isPublic && <Badge variant="secondary">Público</Badge>}
            {!course.isOwner && (
              <Badge variant={course.permission === 'EDIT' ? 'warning' : 'secondary'}>
                {course.permission === 'EDIT' ? 'Editor' : 'Visualizador'}
              </Badge>
            )}
            {course.isOwner && <Badge>Criador</Badge>}
          </div>

          <h1>{course.title}</h1>

          {course.description && <p>{course.description}</p>}

          <div className="meta">
            <span>
              <Play className="icon" />
              {course.lessonsCount} {course.lessonsCount === 1 ? 'aula' : 'aulas'}
            </span>
            <span>
              <Clock className="icon" />
              Atualizado {formatRelativeTime(course.updatedAt)}
            </span>
            <span>
              {course.isPublic ? <Globe2 className="icon" /> : <Lock className="icon" />}
              {course.isPublic ? 'Público' : 'Privado'}
            </span>
          </div>

          {course.owner && (
            <div className="person">
              <Avatar name={course.owner.name || course.owner.login} size="md" />
              <div>
                <strong className="text-[13px]">{course.owner.name || course.owner.login}</strong>
                <br />
                <small>Criador do curso</small>
              </div>
            </div>
          )}

          <div className="mt-5 flex flex-wrap gap-2">
            {canEdit && (
              <>
                <Link to={`/courses/${id}/edit`} className="btn secondary sm">
                  <Edit className="icon" />
                  Editar curso
                </Link>
                <Link to={`/courses/${id}/lessons`} className="btn secondary sm">
                  <Play className="icon" />
                  Gerenciar aulas
                </Link>
              </>
            )}
            {isOwner && (
              <>
                <Link to={`/courses/${id}/share`} className="btn secondary sm">
                  <Share2 className="icon" />
                  Compartilhar
                </Link>
                <Dropdown
                  trigger={
                    <span className="icon-button" aria-label="Mais ações do curso">
                      <MoreVertical className="h-4 w-4" />
                    </span>
                  }
                  items={[
                    {
                      label: 'Excluir curso',
                      value: 'delete',
                      icon: <Trash2 className="h-4 w-4" />,
                      danger: true,
                    },
                  ]}
                  onSelect={(value) => value === 'delete' && handleDelete()}
                  align="right"
                />
              </>
            )}
          </div>

          {progress !== undefined && (
            <div className="card detail-box">
              <div className="spread">
                <div>
                  <h2 style={{ marginBottom: 4 }}>Seu progresso</h2>
                  <p className="small">
                    {progress.completedLessons} de {progress.totalLessons} aulas concluídas
                  </p>
                </div>
                <strong style={{ fontSize: 27, letterSpacing: '-0.04em' }}>
                  {Math.round(coursePercent)}%
                </strong>
              </div>
              <div className="progress" style={{ marginTop: 14 }}>
                <span style={{ width: `${coursePercent}%` }} />
              </div>
              {progress.lastLesson && (
                <p className="small" style={{ marginTop: 10 }}>
                  Última aula: <strong>{progress.lastLesson.title}</strong>
                  {progress.lastWatchedAt && ` · ${formatRelativeTime(progress.lastWatchedAt)}`}
                </p>
              )}
            </div>
          )}

          <div className="detail-box" style={{ padding: 0 }}>
            <div className="spread" style={{ padding: '0 0 10px' }}>
              <div>
                <h2 style={{ marginBottom: 4 }}>Conteúdo do curso</h2>
                <p className="small">
                  {lessons.length} {lessons.length === 1 ? 'aula disponível' : 'aulas disponíveis'}
                </p>
              </div>
              {canEdit && (
                <Link to={`/courses/${id}/lessons`} className="btn secondary sm">
                  <Plus className="icon" />
                  Nova aula
                </Link>
              )}
            </div>

            {lessons.length === 0 ? (
              <div className="card empty">
                <span className="stat-icon">
                  <Play className="icon" />
                </span>
                <h3>Nenhuma aula ainda</h3>
                <p>Adicione aulas para começar a construir seu curso.</p>
                {canEdit && (
                  <Link to={`/courses/${id}/lessons`} className="btn primary">
                    <Plus className="icon" />
                    Adicionar primeira aula
                  </Link>
                )}
              </div>
            ) : (
              <div className="module">
                {lessons.map((lesson, index) => {
                  const lessonProgress =
                    lesson.progress ??
                    progress?.lessonsProgress?.find((item) => item.lessonId === lesson.id);
                  const isCompleted = lessonProgress?.completed;
                  const watchedPercent =
                    lessonProgress && lesson.durationSeconds
                      ? Math.round(
                          ((lessonProgress.watchedSeconds ?? 0) / lesson.durationSeconds) * 100
                        )
                      : 0;

                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => navigate(`/courses/${id}/lessons/${lesson.id}`)}
                      className="module-row w-full text-left"
                      style={{ background: 'transparent' }}
                    >
                      {isCompleted ? (
                        <CheckCircle className="icon text-success" />
                      ) : watchedPercent > 0 ? (
                        <span className="small !font-bold !text-warning">{watchedPercent}%</span>
                      ) : (
                        <span className="small">{index + 1}</span>
                      )}
                      <span className="truncate text-text-primary">{lesson.title}</span>
                      <small>
                        {lesson.durationSeconds
                          ? formatDuration(lesson.durationSeconds)
                          : 'Duração não informada'}
                      </small>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <aside className="card detail-summary">
          <CourseCover title={course.title} thumbnailUrl={course.thumbnailUrl} />
          <div className="card-pad">
            <h2 style={{ fontSize: 22 }}>
              {coursePercent > 0 ? 'Continue aprendendo' : 'Comece sua jornada'}
            </h2>
            <p>
              {coursePercent > 0
                ? 'Seu curso está disponível. Retome de onde parou.'
                : 'Acesse as aulas, acompanhe seu progresso e aprenda no seu ritmo.'}
            </p>

            {continueLesson ? (
              <Link
                to={`/courses/${id}/lessons/${continueLesson.id}`}
                className="btn primary block"
              >
                <Play className="icon" />
                {coursePercent > 0 ? 'Continuar' : 'Acessar curso'}
              </Link>
            ) : (
              canEdit && (
                <Link to={`/courses/${id}/lessons`} className="btn primary block">
                  <Plus className="icon" />
                  Adicionar aula
                </Link>
              )
            )}

            <div className="check-list">
              <div>
                <Users className="icon" />
                Acesso:{' '}
                {isOwner ? 'Criador' : course.permission === 'EDIT' ? 'Editor' : 'Visualizador'}
              </div>
              <div>
                {course.isPublic ? <Globe2 className="icon" /> : <Lock className="icon" />}
                Visibilidade: {course.isPublic ? 'Pública' : 'Privada'}
              </div>
              <div>
                <Play className="icon" />
                {lessons.length} {lessons.length === 1 ? 'aula no curso' : 'aulas no curso'}
              </div>
            </div>

            <small>Acesso e permissões são validados pelo servidor.</small>
          </div>
        </aside>
      </div>

      <div style={{ height: 48 }} />
    </div>
  );
};
