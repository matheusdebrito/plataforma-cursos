import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, FolderOpen, Globe2, Play, Plus, Users } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useCourses } from '../hooks/useApi';
import { Avatar, Badge, Button, Spinner } from '../components/ui';
import type { Course } from '../types';
import { formatRelativeTime } from '../utils';
import { clsx } from 'clsx';

export const DashboardPage = () => {
  const { user } = useAuth();
  const { data, isLoading, error } = useCourses({ limit: 50 });
  const courses = data?.data ?? [];
  const ownedCourses = courses.filter((course) => course.isOwner);
  const sharedCourses = courses.filter((course) => !course.isOwner);
  const lessonsCount = ownedCourses.reduce((total, course) => total + course.lessonsCount, 0);
  const publicCount = ownedCourses.filter((course) => course.isPublic).length;
  const continueCourses = courses
    .filter(
      (course) =>
        course.progress &&
        course.progress.progressPercent < 100 &&
        course.progress.lastLesson
    )
    .sort(
      (a, b) =>
        new Date(b.progress!.lastWatchedAt ?? 0).getTime() -
        new Date(a.progress!.lastWatchedAt ?? 0).getTime()
    )
    .slice(0, 3);

  return (
    <div className="mx-auto max-w-7xl space-y-8 p-4 sm:p-6 lg:p-8">
      <section className="relative overflow-hidden rounded-3xl border border-border bg-bg-secondary px-6 py-8 shadow-sm sm:px-8">
        <div
          className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-primary-light opacity-70 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mb-2 text-sm font-semibold text-primary">
              Sua biblioteca de conhecimento
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
              Olá, {user?.name?.split(' ')[0] || user?.login}
            </h1>
            <p className="mt-3 max-w-2xl text-text-muted">
              Organize seus vídeos em cursos, acompanhe o progresso e compartilhe conteúdos com quem
              você quiser.
            </p>
          </div>
          <Link to="/courses/new">
            <Button size="lg" leftIcon={<Plus className="h-5 w-5" />}>
              Criar curso
            </Button>
          </Link>
        </div>
      </section>

      <section aria-label="Resumo" className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <StatCard
          icon={<FolderOpen className="h-5 w-5" />}
          label="Meus cursos"
          value={ownedCourses.length}
          tone="primary"
        />
        <StatCard
          icon={<Users className="h-5 w-5" />}
          label="Compartilhados"
          value={sharedCourses.length}
          tone="success"
        />
        <StatCard
          icon={<BookOpen className="h-5 w-5" />}
          label="Aulas publicadas"
          value={lessonsCount}
          tone="warning"
        />
        <StatCard
          icon={<Globe2 className="h-5 w-5" />}
          label="Cursos públicos"
          value={publicCount}
          tone="primary"
        />
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-error bg-error-light p-4 text-error-text"
        >
          Não foi possível carregar seus cursos.
        </div>
      )}

      {continueCourses.length > 0 && (
        <section className="space-y-4">
          <SectionTitle title="Continue assistindo" subtitle="Retome exatamente de onde parou" />
          <div className="grid gap-4 md:grid-cols-3">
            {continueCourses.map((course) => (
              <ContinueCard key={course.id} course={course} />
            ))}
          </div>
        </section>
      )}

      <section className="space-y-4">
        <SectionTitle
          title="Meus cursos"
          subtitle="Conteúdos criados e administrados por você"
          action={
            <Link
              className="text-sm font-medium text-primary hover:text-primary-hover"
              to="/courses/new"
            >
              Novo curso
            </Link>
          }
        />
        {isLoading ? (
          <LoadingGrid />
        ) : (
          <CoursesGrid
            courses={ownedCourses}
            emptyTitle="Crie seu primeiro curso"
            emptyText="Agrupe suas aulas em vídeo e monte uma experiência de aprendizado completa."
          />
        )}
      </section>

      {sharedCourses.length > 0 && (
        <section className="space-y-4">
          <SectionTitle
            title="Compartilhados comigo"
            subtitle="Cursos de outros criadores aos quais você tem acesso"
          />
          <CoursesGrid
            courses={sharedCourses}
            emptyTitle="Nenhum curso compartilhado"
            emptyText="Os cursos compartilhados com você aparecerão aqui."
          />
        </section>
      )}
    </div>
  );
};

const StatCard = ({
  icon,
  label,
  value,
  tone,
}: {
  icon: ReactNode;
  label: string;
  value: number;
  tone: 'primary' | 'success' | 'warning';
}) => {
  const tones = {
    primary: 'bg-primary-light text-primary-text',
    success: 'bg-success-light text-success-text',
    warning: 'bg-warning-light text-warning-text',
  };
  return (
    <div className="rounded-2xl border border-border bg-bg-secondary p-4 shadow-sm sm:p-5">
      <div
        className={clsx('mb-4 flex h-10 w-10 items-center justify-center rounded-xl', tones[tone])}
      >
        {icon}
      </div>
      <p className="text-2xl font-bold text-text-primary">{value}</p>
      <p className="mt-1 text-xs text-text-muted sm:text-sm">{label}</p>
    </div>
  );
};

const SectionTitle = ({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle: string;
  action?: ReactNode;
}) => (
  <div className="flex items-end justify-between gap-4">
    <div>
      <h2 className="text-xl font-bold text-text-primary">{title}</h2>
      <p className="mt-1 text-sm text-text-muted">{subtitle}</p>
    </div>
    {action}
  </div>
);

const LoadingGrid = () => (
  <div className="flex min-h-48 items-center justify-center">
    <Spinner size="lg" />
  </div>
);

const CoursesGrid = ({
  courses,
  emptyTitle,
  emptyText,
}: {
  courses: Course[];
  emptyTitle: string;
  emptyText: string;
}) => {
  if (courses.length === 0)
    return (
      <div className="bg-bg-secondary/60 rounded-2xl border border-dashed border-border px-6 py-12 text-center">
        <FolderOpen className="mx-auto h-10 w-10 text-text-muted" />
        <h3 className="mt-4 font-semibold text-text-primary">{emptyTitle}</h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-text-muted">{emptyText}</p>
      </div>
    );
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {courses.map((course) => (
        <CourseCard key={course.id} course={course} />
      ))}
    </div>
  );
};

const CourseCard = ({ course }: { course: Course }) => {
  const progress = course.progress?.progressPercent ?? 0;
  return (
    <Link
      to={`/courses/${course.id}`}
      className="hover:border-primary/50 group overflow-hidden rounded-2xl border border-border bg-bg-secondary shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-bg-tertiary">
        {course.thumbnailUrl ? (
          <img
            src={course.thumbnailUrl}
            alt=""
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <BookOpen className="h-12 w-12 text-text-muted" />
          </div>
        )}
        <div className="absolute left-3 top-3 flex gap-2">
          {!course.isOwner && (
            <Badge variant={course.permission === 'EDIT' ? 'warning' : 'secondary'} size="sm">
              {course.permission === 'EDIT' ? 'Editor' : 'Aluno'}
            </Badge>
          )}
          {course.isPublic && (
            <Badge variant="outline" size="sm">
              Público
            </Badge>
          )}
        </div>
      </div>
      <div className="p-5">
        <h3 className="truncate text-lg font-semibold text-text-primary transition-colors group-hover:text-primary">
          {course.title}
        </h3>
        <p className="mt-2 line-clamp-2 min-h-10 text-sm text-text-muted">
          {course.description || 'Sem descrição.'}
        </p>
        <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-xs text-text-muted">
          <span className="flex items-center gap-2">
            <Avatar name={course.owner.name || course.owner.login} size="xs" />
            {course.owner.name || course.owner.login}
          </span>
          <span>
            {course.lessonsCount} {course.lessonsCount === 1 ? 'aula' : 'aulas'}
          </span>
        </div>
        {progress > 0 && (
          <div className="mt-4">
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-text-muted">Progresso</span>
              <span className="font-medium text-text-primary">{Math.round(progress)}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-bg-tertiary">
              <div className="h-full rounded-full bg-primary" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}
      </div>
    </Link>
  );
};

const ContinueCard = ({ course }: { course: Course }) => {
  const progress = course.progress!;
  return (
    <Link
      to={`/courses/${course.id}/lessons/${progress.lastLesson!.id}`}
      className="hover:border-primary/50 group flex gap-4 rounded-2xl border border-border bg-bg-secondary p-4 transition-colors"
    >
      <div className="flex h-16 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-primary-light">
        {course.thumbnailUrl ? (
          <img src={course.thumbnailUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <Play className="h-6 w-6 text-primary" />
        )}
      </div>
      <div className="min-w-0">
        <p className="truncate font-semibold text-text-primary group-hover:text-primary">
          {course.title}
        </p>
        <p className="mt-1 truncate text-xs text-text-muted">{progress.lastLesson!.title}</p>
        <p className="mt-2 text-xs text-text-muted">
          {Math.round(progress.progressPercent)}% · {progress.lastWatchedAt ? formatRelativeTime(progress.lastWatchedAt) : 'Posição salva'}
        </p>
      </div>
    </Link>
  );
};
