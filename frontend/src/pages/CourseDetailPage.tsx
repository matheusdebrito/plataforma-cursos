import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Edit,
  Share2,
  Trash2,
  Play,
  Clock,
  CheckCircle,
  MoreVertical,
  ChevronRight,
  Plus,
} from 'lucide-react';
import { useCourse, useDeleteCourse } from '../hooks/useApi';
import { Button, Card, CardContent, Badge, Dropdown, Avatar, Spinner } from '../components/ui';
import { formatRelativeTime } from '../utils';
import { clsx } from 'clsx';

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

  const handleLessonClick = (lessonId: string) => {
    navigate(`/courses/${id}/lessons/${lessonId}`);
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="p-6 text-center">
        <h2 className="mb-2 text-xl font-semibold text-text-primary">Curso não encontrado</h2>
        <p className="mb-4 text-text-muted">O curso que você procura não existe ou foi removido.</p>
        <Link to="/">
          <Button variant="primary">Voltar ao Dashboard</Button>
        </Link>
      </div>
    );
  }

  const progress = course.progress;
  const resumeLesson = progress?.lastLesson?.id ?? course.lessons?.[0]?.id;

  return (
    <div className="space-y-6 p-4 lg:p-6">
      {/* Header do Curso */}
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex-1">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            {course.isPublic && (
              <Badge variant="outline" size="sm">
                Público
              </Badge>
            )}
            {!course.isOwner && (
              <Badge variant={course.permission === 'EDIT' ? 'warning' : 'secondary'} size="sm">
                {course.permission === 'EDIT' ? 'Editor' : 'Visualizador'}
              </Badge>
            )}
          </div>

          <h1 className="mb-2 text-3xl font-bold text-text-primary">{course.title}</h1>

          <div className="mb-4 flex flex-wrap items-center gap-4 text-sm text-text-muted">
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {course.lessonsCount} aulas
            </span>
            {course.owner && (
              <span className="flex items-center gap-1">
                <Avatar name={course.owner.name} size="xs" />
                {course.owner.name}
              </span>
            )}
            <span>Atualizado {formatRelativeTime(course.updatedAt)}</span>
          </div>

          {course.description && (
            <p className="mt-4 line-clamp-3 text-text-secondary">{course.description}</p>
          )}
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-3">
          {resumeLesson && (
            <Link
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-primary px-4 py-2 font-medium text-primary-on"
              to={`/courses/${id}/lessons/${resumeLesson}`}
            >
              <Play size={18} />
              {progress?.lastLesson ? 'Continuar estudando' : 'Começar curso'}
            </Link>
          )}
          {canEdit && (
            <>
              <Link to={`/courses/${id}/edit`}>
                <Button variant="secondary" leftIcon={<Edit className="h-4 w-4" />}>
                  Editar
                </Button>
              </Link>
              <Link to={`/courses/${id}/lessons`}>
                <Button variant="secondary" leftIcon={<Play className="h-4 w-4" />}>
                  Gerenciar Aulas
                </Button>
              </Link>
            </>
          )}

          {isOwner && (
            <>
              <Link to={`/courses/${id}/share`}>
                <Button variant="secondary" leftIcon={<Share2 className="h-4 w-4" />}>
                  Compartilhar
                </Button>
              </Link>
              <Dropdown
                trigger={
                  <Button variant="ghost" size="sm">
                    <MoreVertical className="h-5 w-5" />
                  </Button>
                }
                items={[
                  {
                    label: 'Excluir Curso',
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
      </div>

      {/* Progress Bar */}
      {progress !== undefined && (
        <div className="rounded-xl border border-border bg-bg-secondary p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="font-medium text-text-primary">Seu Progresso</p>
              <p className="text-sm text-text-muted">
                {progress.completedLessons} de {progress.totalLessons} aulas concluídas
              </p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-primary">
                {Math.round(progress.progressPercent)}%
              </p>
            </div>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-bg-tertiary">
            <div
              className="h-full rounded-full bg-primary transition-all duration-500"
              style={{ width: `${progress.progressPercent}%` }}
            />
          </div>
          {progress.lastLesson && (
            <p className="mt-2 text-sm text-text-muted">
              Última aula:{' '}
              <span className="font-medium text-text-primary">{progress.lastLesson.title}</span>
              {progress.lastWatchedAt && ` • ${formatRelativeTime(progress.lastWatchedAt)}`}
            </p>
          )}
        </div>
      )}

      {/* Lessons List */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-text-primary">
            Aulas ({course.lessons?.length || 0})
          </h2>
          {canEdit && (
            <Link to={`/courses/${id}/lessons`}>
              <Button variant="ghost" size="sm" leftIcon={<Plus className="h-4 w-4" />}>
                Nova Aula
              </Button>
            </Link>
          )}
        </div>

        {course.lessons?.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Play className="mx-auto mb-3 h-12 w-12 text-border" />
              <h3 className="mb-1 font-semibold text-text-primary">Nenhuma aula ainda</h3>
              <p className="mb-4 text-text-muted">
                Adicione aulas para começar a construir seu curso
              </p>
              {canEdit && (
                <Link to={`/courses/${id}/lessons`}>
                  <Button size="sm" leftIcon={<Plus className="h-4 w-4" />}>
                    Adicionar Primeira Aula
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-2">
            {course.lessons?.map((lesson: any, index: number) => (
              <LessonItem
                key={lesson.id}
                lesson={lesson}
                index={index}
                progress={lesson.progress}
                isCurrent={progress?.lastLesson?.id === lesson.id}
                onClick={() => handleLessonClick(lesson.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const LessonItem = ({
  lesson,
  index,
  progress,
  isCurrent,
  onClick,
}: {
  lesson: any;
  index: number;
  progress?: any;
  isCurrent?: boolean;
  onClick: () => void;
}) => {
  const isCompleted = progress?.completed;
  const watchedPercent =
    progress && lesson.durationSeconds
      ? Math.round((progress.watchedSeconds / lesson.durationSeconds) * 100)
      : 0;

  return (
    <button
      onClick={onClick}
      className={clsx(
        'flex w-full items-center gap-4 rounded-lg p-4 text-left transition-all',
        isCurrent
          ? 'bg-primary/10 border border-primary'
          : 'border border-border bg-bg-secondary hover:bg-bg-tertiary'
      )}
    >
      {/* Status/Number */}
      <div
        className={clsx(
          'flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full',
          'border-2 transition-colors',
          isCompleted
            ? 'border-success bg-success text-white'
            : watchedPercent > 0
              ? 'border-warning text-warning'
              : 'border-border text-text-muted'
        )}
      >
        {isCompleted ? (
          <CheckCircle className="h-5 w-5" />
        ) : watchedPercent > 0 ? (
          <span className="text-xs font-medium">{watchedPercent}%</span>
        ) : (
          <span className="text-lg font-light">{index + 1}</span>
        )}
      </div>

      {/* Info */}
      <div className="min-w-0 flex-1">
        <h4 className="truncate font-medium text-text-primary">{lesson.title}</h4>
        <div className="mt-1 flex items-center gap-2 text-sm text-text-muted">
          {lesson.durationSeconds && (
            <span className="flex items-center gap-1">
              <Clock className="h-4 w-4" />
              {formatDuration(lesson.durationSeconds)}
            </span>
          )}
          {progress?.watchedSeconds && (
            <span className="flex items-center gap-1 text-warning">
              <Play className="h-4 w-4" />
              {formatDuration(progress.watchedSeconds)} assistido
            </span>
          )}
        </div>

        {/* Mini progress bar */}
        {!isCompleted && watchedPercent > 0 && (
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-bg-tertiary">
            <div
              className="h-full rounded-full bg-warning transition-all duration-300"
              style={{ width: `${watchedPercent}%` }}
            />
          </div>
        )}
      </div>

      {/* Chevron */}
      <ChevronRight className="h-5 w-5 flex-shrink-0 text-text-muted" />
    </button>
  );
};

const formatDuration = (seconds: number): string => {
  if (!seconds || seconds < 0) return '0:00';
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;

  if (hours > 0) {
    return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
};
