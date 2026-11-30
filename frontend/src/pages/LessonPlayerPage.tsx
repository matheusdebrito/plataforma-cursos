import { Link, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, CheckCircle, Play, ListVideo } from 'lucide-react';
import { useCourse, useLesson, useCompleteLesson, useUncompleteLesson } from '../hooks/useApi';
import { Button, Spinner, Badge } from '../components/ui';
import { ThemeToggle } from '../components/layout/ThemeToggle';
import { VideoPlayer } from '../components/progress/VideoPlayer';
import { ProgressLine } from '../components/courses/CourseCard';
import { formatDuration } from '../utils';
import { clsx } from 'clsx';

export function LessonPlayerPage() {
  const { id: courseId = '', lessonId = '' } = useParams<{ id: string; lessonId: string }>();
  const courseQuery = useCourse(courseId);
  const lessonQuery = useLesson(courseId, lessonId);
  const complete = useCompleteLesson();
  const uncomplete = useUncompleteLesson();
  const course = courseQuery.data;
  const lesson = lessonQuery.data;
  const lessons = [...(course?.lessons ?? [])].sort(
    (a, b) => a.orderIndex - b.orderIndex || a.id.localeCompare(b.id)
  );
  const index = lessons.findIndex((item) => item.id === lessonId);
  const previous = index > 0 ? lessons[index - 1] : undefined;
  const next = index >= 0 ? lessons[index + 1] : undefined;
  const isComplete = !!lesson?.progress?.completed;
  const pending = complete.isPending || uncomplete.isPending;
  const courseUrl = '/courses/' + courseId;
  const lessonUrl = (id: string) => courseUrl + '/lessons/' + id;
  const navClass =
    'inline-flex min-h-10 items-center gap-2 rounded-lg border border-border bg-bg-secondary px-3 py-2 text-sm font-medium text-text-primary hover:bg-bg-tertiary';

  if (lessonQuery.isLoading || courseQuery.isLoading)
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  if (!course || !lesson || courseQuery.isError || lessonQuery.isError)
    return (
      <main className="mx-auto max-w-xl space-y-4 p-8">
        <h1 className="text-xl font-semibold">Não foi possível abrir a aula</h1>
        <p className="text-text-muted">Verifique se o curso existe e se você tem acesso.</p>
        <Link className={navClass} to={courseUrl}>
          <ChevronLeft size={18} />
          Voltar ao curso
        </Link>
        <Button
          variant="secondary"
          onClick={() => {
            void courseQuery.refetch();
            void lessonQuery.refetch();
          }}
        >
          Tentar novamente
        </Button>
      </main>
    );

  return (
    <div className="min-h-screen bg-bg-primary">
      <header className="sticky top-0 z-20 flex min-w-0 items-center justify-between gap-3 border-b border-border bg-bg-secondary px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            to={courseUrl}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg p-2 text-sm text-text-secondary hover:bg-bg-tertiary"
            aria-label="Voltar ao curso"
          >
            <ChevronLeft size={20} />
            <span className="hidden sm:inline">Voltar</span>
          </Link>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-text-primary">{course.title}</p>
            <p className="text-xs text-text-muted">Ambiente de estudos</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Badge variant={isComplete ? 'success' : 'primary'} size="sm">
            {isComplete ? 'Concluída' : 'Em estudo'}
          </Badge>
          <ThemeToggle />
        </div>
      </header>
      <main className="mx-auto grid max-w-[1800px] gap-5 p-4 sm:p-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <section className="min-w-0 space-y-5">
          <VideoPlayer
            key={lesson.id + ':' + lesson.videoUrl}
            lessonId={lesson.id}
            videoUrl={lesson.videoUrl}
            initialProgress={lesson.progress}
            onEnded={() => {
              if (!isComplete && !pending) complete.mutate(lesson.id);
            }}
          />
          <div className="space-y-3 rounded-xl border border-border bg-bg-secondary p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                  Aula {index + 1} de {lessons.length}
                </p>
                <h1 className="mt-1 break-words text-2xl font-semibold text-text-primary">
                  {lesson.title}
                </h1>
              </div>
              <Button
                variant={isComplete ? 'secondary' : 'primary'}
                disabled={pending}
                leftIcon={<CheckCircle size={18} />}
                onClick={() =>
                  isComplete ? uncomplete.mutate(lesson.id) : complete.mutate(lesson.id)
                }
              >
                {pending
                  ? 'Salvando…'
                  : isComplete
                    ? 'Marcar como não concluída'
                    : 'Marcar como concluída'}
              </Button>
            </div>
            {(complete.isError || uncomplete.isError) && (
              <p role="alert" className="text-sm text-error">
                Não foi possível alterar a conclusão. Tente novamente.
              </p>
            )}
            {lesson.description && (
              <p className="whitespace-pre-wrap break-words text-sm leading-relaxed text-text-secondary">
                {lesson.description}
              </p>
            )}
            <nav
              className="flex flex-wrap justify-between gap-2 border-t border-border pt-4"
              aria-label="Navegação entre aulas"
            >
              {previous ? (
                <Link to={lessonUrl(previous.id)} className={navClass}>
                  <ChevronLeft size={17} />
                  Aula anterior
                </Link>
              ) : (
                <span />
              )}
              {next ? (
                <Link to={lessonUrl(next.id)} className={navClass}>
                  Próxima aula
                  <ChevronRight size={17} />
                </Link>
              ) : (
                <Link to={courseUrl} className={navClass}>
                  Voltar ao curso
                </Link>
              )}
            </nav>
          </div>
        </section>
        <aside
          aria-label="Conteúdo do curso"
          className="min-w-0 self-start overflow-hidden rounded-xl border border-border bg-bg-secondary xl:sticky xl:top-24"
        >
          <div className="space-y-4 border-b border-border p-4">
            <h2 className="flex items-center gap-2 text-base font-semibold text-text-primary">
              <ListVideo size={20} className="text-primary" />
              Conteúdo do curso
            </h2>
            <ProgressLine
              value={course.progress?.progressPercent ?? 0}
              label={
                (course.progress?.completedLessons ?? 0) +
                ' de ' +
                lessons.length +
                ' aulas concluídas'
              }
            />
          </div>
          <ol className="max-h-[65vh] divide-y divide-border overflow-y-auto">
            {lessons.map((item, position) => {
              const current = item.id === lessonId;
              const completed = current ? isComplete : !!item.progress?.completed;
              return (
                <li key={item.id}>
                  <Link
                    to={lessonUrl(item.id)}
                    aria-current={current ? 'page' : undefined}
                    className={clsx(
                      'flex min-w-0 items-start gap-3 p-4 transition-colors hover:bg-bg-tertiary',
                      current && 'border-l-2 border-primary bg-primary-light'
                    )}
                  >
                    {completed ? (
                      <CheckCircle size={18} className="mt-0.5 shrink-0 text-success" />
                    ) : (
                      <Play
                        size={18}
                        className={clsx(
                          'mt-0.5 shrink-0',
                          current ? 'text-primary' : 'text-text-muted'
                        )}
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="break-words text-sm font-medium text-text-primary">
                        {position + 1}. {item.title}
                      </p>
                      <p className="mt-1 text-xs text-text-muted">
                        {item.durationSeconds ? formatDuration(item.durationSeconds) + ' · ' : ''}
                        {current ? 'Aula atual' : completed ? 'Concluída' : 'Não concluída'}
                      </p>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ol>
        </aside>
      </main>
    </div>
  );
}
