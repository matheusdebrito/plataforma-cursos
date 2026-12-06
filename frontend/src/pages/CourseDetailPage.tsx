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
  Users,
  Globe2,
  Lock,
} from 'lucide-react';
import { useCourse, useDeleteCourse } from '../hooks/useApi';
import { Button, Card, CardContent, Badge, Dropdown, Avatar, Spinner } from '../components/ui';
import { CourseCover } from '../components/courses';
import { formatRelativeTime, formatDuration } from '../utils';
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
      <div className="flex min-h-64 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error || !course) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h2 className="mb-2 text-xl font-bold text-text-primary">Curso não encontrado</h2>
        <p className="mb-5 text-sm text-text-muted">
          O curso que você procura não existe ou foi removido.
        </p>
        <Link to="/">
          <Button>Voltar à visão geral</Button>
        </Link>
      </div>
    );
  }

  const progress = course.progress;
  const lessons = course.lessons ?? [];
  const firstLesson = lessons[0];
  const continueLesson = progress?.lastLesson ?? firstLesson;

  return (
    <div className="space-y-6">
      <nav
        aria-label="Trilha de navegação"
        className="flex flex-wrap items-center gap-2 text-xs text-text-muted"
      >
        <Link to="/" className="transition-colors hover:text-text-primary">
          Visão geral
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="truncate text-text-secondary">{course.title}</span>
      </nav>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(280px,1fr)]">
        <div className="min-w-0 space-y-6">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              {course.isPublic && <Badge variant="secondary">Público</Badge>}
              {!course.isOwner && (
                <Badge variant={course.permission === 'EDIT' ? 'warning' : 'secondary'}>
                  {course.permission === 'EDIT' ? 'Editor' : 'Visualizador'}
                </Badge>
              )}
              {course.isOwner && <Badge>Criador</Badge>}
            </div>

            <h1 className="max-w-[760px] text-[32px] font-extrabold leading-[1.08] tracking-[-0.045em] text-text-primary sm:text-[40px]">
              {course.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] text-text-muted">
              <span className="flex items-center gap-1.5">
                <Play className="h-4 w-4" />
                {course.lessonsCount} {course.lessonsCount === 1 ? 'aula' : 'aulas'}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                Atualizado {formatRelativeTime(course.updatedAt)}
              </span>
              {course.owner && (
                <span className="flex items-center gap-1.5">
                  <Avatar name={course.owner.name || course.owner.login} size="xs" />
                  {course.owner.name || course.owner.login}
                </span>
              )}
            </div>

            {course.description && (
              <p className="mt-4 max-w-[720px] text-[15px] leading-relaxed text-text-secondary">
                {course.description}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {canEdit && (
              <>
                <Link to={`/courses/${id}/edit`}>
                  <Button variant="secondary" leftIcon={<Edit className="h-4 w-4" />}>
                    Editar curso
                  </Button>
                </Link>
                <Link to={`/courses/${id}/lessons`}>
                  <Button variant="secondary" leftIcon={<Play className="h-4 w-4" />}>
                    Gerenciar aulas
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
                    <span className="inline-grid h-9 w-9 place-items-center rounded-md border border-border bg-bg-secondary text-text-secondary transition-colors hover:bg-bg-primary hover:text-text-primary">
                      <span className="sr-only">Mais ações do curso</span>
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
            <div className="rounded-xl border border-border bg-bg-secondary p-5 shadow-md">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-text-primary">Seu progresso</p>
                  <p className="mt-0.5 text-sm text-text-muted">
                    {progress.completedLessons} de {progress.totalLessons} aulas concluídas
                  </p>
                </div>
                <p className="text-[27px] font-extrabold leading-none tracking-[-0.04em] text-text-primary">
                  {Math.round(progress.progressPercent)}%
                </p>
              </div>
              <div
                className="mt-4 h-2 overflow-hidden rounded-full bg-bg-tertiary"
                role="progressbar"
                aria-label="Progresso do curso"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progress.progressPercent)}
              >
                <div
                  className="h-full rounded-full bg-primary transition-all duration-500"
                  style={{ width: `${progress.progressPercent}%` }}
                />
              </div>
              {progress.lastLesson && (
                <p className="mt-3 text-[13px] text-text-muted">
                  Última aula:{' '}
                  <span className="font-semibold text-text-primary">
                    {progress.lastLesson.title}
                  </span>
                  {progress.lastWatchedAt && ` · ${formatRelativeTime(progress.lastWatchedAt)}`}
                </p>
              )}
            </div>
          )}

          <section aria-labelledby="course-content-title" className="space-y-3">
            <div className="flex items-end justify-between gap-3">
              <div>
                <h2
                  id="course-content-title"
                  className="text-[19px] font-bold tracking-[-0.02em] text-text-primary"
                >
                  Conteúdo do curso
                </h2>
                <p className="mt-0.5 text-[13px] text-text-muted">
                  {lessons.length} {lessons.length === 1 ? 'aula disponível' : 'aulas disponíveis'}
                </p>
              </div>
              {canEdit && (
                <Link to={`/courses/${id}/lessons`}>
                  <Button variant="ghost" size="sm" leftIcon={<Plus className="h-4 w-4" />}>
                    Nova aula
                  </Button>
                </Link>
              )}
            </div>

            {lessons.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-bg-tertiary text-text-primary">
                    <Play className="h-6 w-6" />
                  </span>
                  <h3 className="mt-4 font-semibold text-text-primary">Nenhuma aula ainda</h3>
                  <p className="mb-4 mt-1 text-sm text-text-muted">
                    Adicione aulas para começar a construir seu curso.
                  </p>
                  {canEdit && (
                    <Link to={`/courses/${id}/lessons`}>
                      <Button size="sm" leftIcon={<Plus className="h-4 w-4" />}>
                        Adicionar primeira aula
                      </Button>
                    </Link>
                  )}
                </CardContent>
              </Card>
            ) : (
              <div className="overflow-hidden rounded-xl border border-border bg-bg-secondary shadow-md">
                {lessons.map((lesson, index) => (
                  <LessonItem
                    key={lesson.id}
                    lesson={lesson}
                    index={index}
                    progress={
                      lesson.progress ??
                      progress?.lessonsProgress?.find((p) => p.lessonId === lesson.id)
                    }
                    isCurrent={progress?.lastLesson?.id === lesson.id}
                    onClick={() => handleLessonClick(lesson.id)}
                  />
                ))}
              </div>
            )}
          </section>
        </div>

        <aside className="xl:sticky xl:top-[93px]">
          <Card padding="none" className="overflow-hidden">
            <CourseCover
              title={course.title}
              thumbnailUrl={course.thumbnailUrl}
              className="h-[190px]"
            />
            <div className="space-y-4 p-5">
              {continueLesson ? (
                <>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-text-muted">
                      {progress && progress.progressPercent > 0
                        ? 'Continue aprendendo'
                        : 'Comece agora'}
                    </p>
                    <h2 className="mt-1 text-lg font-bold text-text-primary">
                      {progress && progress.progressPercent > 0
                        ? `${Math.round(progress.progressPercent)}% concluído`
                        : 'Acesse as aulas do curso'}
                    </h2>
                  </div>
                  <Link to={`/courses/${id}/lessons/${continueLesson.id}`} className="block">
                    <Button fullWidth leftIcon={<Play className="h-4 w-4" />}>
                      {progress && progress.progressPercent > 0
                        ? 'Continuar'
                        : 'Assistir primeira aula'}
                    </Button>
                  </Link>
                </>
              ) : (
                canEdit && (
                  <Link to={`/courses/${id}/lessons`} className="block">
                    <Button fullWidth leftIcon={<Plus className="h-4 w-4" />}>
                      Adicionar aula
                    </Button>
                  </Link>
                )
              )}

              <div className="space-y-2.5 border-t border-border pt-4 text-[13px]">
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-text-muted">
                    <Users className="h-4 w-4" /> Acesso
                  </span>
                  <span className="font-semibold text-text-primary">
                    {isOwner ? 'Criador' : course.permission === 'EDIT' ? 'Editor' : 'Visualizador'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-text-muted">
                    {course.isPublic ? (
                      <Globe2 className="h-4 w-4" />
                    ) : (
                      <Lock className="h-4 w-4" />
                    )}
                    Visibilidade
                  </span>
                  <span className="font-semibold text-text-primary">
                    {course.isPublic ? 'Público' : 'Privado'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2 text-text-muted">
                    <Play className="h-4 w-4" /> Aulas
                  </span>
                  <span className="font-semibold text-text-primary">{lessons.length}</span>
                </div>
              </div>
            </div>
          </Card>
        </aside>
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
  lesson: { id: string; title: string; durationSeconds?: number | null };
  index: number;
  progress?: { completed?: boolean; watchedSeconds?: number };
  isCurrent?: boolean;
  onClick: () => void;
}) => {
  const isCompleted = progress?.completed;
  const watchedPercent =
    progress && lesson.durationSeconds
      ? Math.round(((progress.watchedSeconds ?? 0) / lesson.durationSeconds) * 100)
      : 0;

  return (
    <button
      type="button"
      onClick={onClick}
      className={clsx(
        'flex w-full items-center gap-3 border-b border-border px-4 py-3.5 text-left transition-colors last:border-b-0',
        isCurrent
          ? 'bg-bg-primary shadow-[inset_3px_0_0_0_var(--color-accent)]'
          : 'hover:bg-bg-primary'
      )}
    >
      <div
        className={clsx(
          'grid h-9 w-9 flex-none place-items-center rounded-full border text-[12px] font-bold',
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
          `${watchedPercent}%`
        ) : (
          index + 1
        )}
      </div>

      <div className="min-w-0 flex-1">
        <h4
          className={clsx(
            'truncate text-sm',
            isCurrent ? 'font-bold text-text-primary' : 'font-semibold text-text-primary'
          )}
        >
          {lesson.title}
        </h4>
        <div className="mt-0.5 flex items-center gap-3 text-xs text-text-muted">
          {lesson.durationSeconds ? (
            <span className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {formatDuration(lesson.durationSeconds)}
            </span>
          ) : (
            <span>Duração não informada</span>
          )}
          {!isCompleted && progress?.watchedSeconds ? (
            <span className="flex items-center gap-1 text-warning">
              <Play className="h-3.5 w-3.5" />
              {formatDuration(progress.watchedSeconds)} assistido
            </span>
          ) : null}
        </div>
      </div>

      <ChevronRight className="h-4 w-4 flex-none text-text-muted" />
    </button>
  );
};
