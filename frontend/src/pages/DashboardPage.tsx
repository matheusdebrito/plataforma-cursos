import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, FolderOpen, Globe2, Play, Plus, Users } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useCourses } from '../hooks/useApi';
import { Avatar, Badge, Button, Spinner } from '../components/ui';
import { CourseCover } from '../components/courses';
import type { Course } from '../types';
import { formatRelativeTime } from '../utils';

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
        course.progress.progressPercent > 0 &&
        course.progress.progressPercent < 100 &&
        course.progress.lastLesson
    )
    .sort(
      (a, b) =>
        new Date(b.progress!.lastWatchedAt).getTime() -
        new Date(a.progress!.lastWatchedAt).getTime()
    )
    .slice(0, 3);

  const resumeCourse = continueCourses[0];

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[27px] font-extrabold tracking-[-0.04em] text-text-primary sm:text-[31px]">
            Olá, {user?.name?.split(' ')[0] || user?.login}
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            Veja como está sua jornada e organize seus conteúdos.
          </p>
        </div>
        <Link to="/courses/new">
          <Button leftIcon={<Plus className="h-4 w-4" />}>Novo curso</Button>
        </Link>
      </div>

      <section className="relative overflow-hidden rounded-3xl bg-[#171717] px-6 py-7 text-white sm:px-7">
        <span className="pointer-events-none absolute -right-8 -top-24 h-64 w-64 rounded-full border border-white/15" />
        <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-white/60">
              Sua evolução importa
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-[-0.03em]">
              {resumeCourse ? 'Continue de onde parou.' : 'Comece sua biblioteca.'}
            </h2>
            <p className="mt-1.5 max-w-xl text-sm text-white/70">
              {resumeCourse
                ? 'Uma nova etapa está a uma aula de distância. Retome seu curso em andamento.'
                : 'Crie seu primeiro curso, adicione aulas em vídeo e compartilhe com quem quiser.'}
            </p>
          </div>
          {resumeCourse ? (
            <Link
              to={`/courses/${resumeCourse.id}/lessons/${resumeCourse.progress!.lastLesson!.id}`}
            >
              <Button
                variant="secondary"
                leftIcon={<Play className="h-4 w-4" />}
                className="border-white/20 !bg-white !text-[#171717] hover:!bg-white/90"
              >
                Retomar aprendizado
              </Button>
            </Link>
          ) : (
            <Link to="/courses/new">
              <Button
                variant="secondary"
                leftIcon={<Plus className="h-4 w-4" />}
                className="border-white/20 !bg-white !text-[#171717] hover:!bg-white/90"
              >
                Criar curso
              </Button>
            </Link>
          )}
        </div>
      </section>

      <section aria-label="Resumo" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          icon={<FolderOpen className="h-5 w-5" />}
          label="Meus cursos"
          value={ownedCourses.length}
          hint="Criados por você"
        />
        <StatCard
          icon={<Users className="h-5 w-5" />}
          label="Compartilhados"
          value={sharedCourses.length}
          hint="Com acesso recebido"
        />
        <StatCard
          icon={<BookOpen className="h-5 w-5" />}
          label="Aulas publicadas"
          value={lessonsCount}
          hint="Total nos seus cursos"
        />
        <StatCard
          icon={<Globe2 className="h-5 w-5" />}
          label="Cursos públicos"
          value={publicCount}
          hint="Visíveis por link"
        />
      </section>

      {error && (
        <div
          role="alert"
          className="border-error/30 rounded-md border bg-error-light p-4 text-sm text-error-text"
        >
          Não foi possível carregar seus cursos.
        </div>
      )}

      {continueCourses.length > 0 && (
        <section className="space-y-3">
          <SectionTitle
            title="Continue aprendendo"
            subtitle="Seus cursos em andamento."
            action={
              <span className="text-xs font-semibold text-text-muted">
                {continueCourses.length}{' '}
                {continueCourses.length === 1 ? 'curso em andamento' : 'cursos em andamento'}
              </span>
            }
          />
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {continueCourses.map((course) => (
              <ContinueCard key={course.id} course={course} />
            ))}
          </div>
        </section>
      )}

      <section className="space-y-3">
        <SectionTitle
          title="Meus cursos"
          subtitle="Conteúdos criados e administrados por você."
          action={
            <Link className="text-link text-sm" to="/courses/new">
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
        <section className="space-y-3">
          <SectionTitle
            title="Compartilhados comigo"
            subtitle="Cursos de outros criadores aos quais você tem acesso."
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
  hint,
}: {
  icon: ReactNode;
  label: string;
  value: number;
  hint: string;
}) => (
  <div className="rounded-xl border border-border bg-bg-secondary p-4 shadow-md">
    <div className="flex items-start justify-between gap-2">
      <p className="text-xs font-semibold text-text-muted">{label}</p>
      <span className="grid h-8 w-8 flex-none place-items-center rounded-lg bg-bg-tertiary text-text-primary">
        {icon}
      </span>
    </div>
    <p className="mt-3 text-[27px] font-extrabold leading-none tracking-[-0.04em] text-text-primary">
      {value}
    </p>
    <p className="mt-2 text-[11px] text-text-muted">{hint}</p>
  </div>
);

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
      <h2 className="text-[19px] font-bold tracking-[-0.02em] text-text-primary">{title}</h2>
      <p className="mt-0.5 text-[13px] text-text-muted">{subtitle}</p>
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
      <div className="rounded-xl border border-dashed border-border bg-bg-secondary px-6 py-12 text-center">
        <span className="mx-auto grid h-10 w-10 place-items-center rounded-lg bg-bg-tertiary text-text-primary">
          <FolderOpen className="h-5 w-5" />
        </span>
        <h3 className="mt-4 font-semibold text-text-primary">{emptyTitle}</h3>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-text-muted">{emptyText}</p>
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
      className="hover:border-text-muted/40 group flex flex-col overflow-hidden rounded-xl border border-border bg-bg-secondary shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg"
    >
      <div className="relative">
        <CourseCover
          title={course.title}
          thumbnailUrl={course.thumbnailUrl}
          className="aspect-[16/9]"
        />
        <div className="absolute left-3 top-3 flex gap-1.5">
          {!course.isOwner && (
            <Badge variant={course.permission === 'EDIT' ? 'warning' : 'secondary'} size="sm">
              {course.permission === 'EDIT' ? 'Editor' : 'Aluno'}
            </Badge>
          )}
          {course.isPublic && (
            <Badge variant="outline" size="sm" className="border-white/30 bg-black/20 text-white">
              Público
            </Badge>
          )}
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <h3 className="line-clamp-1 text-[17px] font-bold tracking-[-0.02em] text-text-primary transition-colors group-hover:underline">
          {course.title}
        </h3>
        <p className="line-clamp-2 min-h-[34px] text-[13px] leading-relaxed text-text-secondary">
          {course.description || 'Sem descrição.'}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-border pt-3 text-xs text-text-muted">
          <span className="flex min-w-0 items-center gap-2">
            <Avatar name={course.owner.name || course.owner.login} size="xs" />
            <span className="truncate">{course.owner.name || course.owner.login}</span>
          </span>
          <span className="flex-none">
            {course.lessonsCount} {course.lessonsCount === 1 ? 'aula' : 'aulas'}
          </span>
        </div>
        {progress > 0 && (
          <div>
            <div className="mb-1 flex justify-between text-[11px]">
              <span className="text-text-muted">Progresso</span>
              <span className="font-bold text-text-primary">{Math.round(progress)}%</span>
            </div>
            <div
              className="h-1.5 overflow-hidden rounded-full bg-bg-tertiary"
              role="progressbar"
              aria-label="Progresso do curso"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress)}
            >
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
      className="hover:border-text-muted/40 group grid overflow-hidden rounded-xl border border-border bg-bg-secondary shadow-md transition-all hover:-translate-y-0.5 hover:shadow-lg sm:grid-cols-[150px_minmax(0,1fr)]"
    >
      <div className="relative hidden sm:block">
        <CourseCover
          title={course.title}
          thumbnailUrl={course.thumbnailUrl}
          compact
          className="h-full min-h-[160px]"
        />
      </div>
      <div className="flex flex-col gap-2.5 p-4">
        <Badge variant="secondary" size="sm" className="self-start">
          {course.isOwner ? 'Seu curso' : 'Compartilhado'}
        </Badge>
        <p className="line-clamp-2 font-bold leading-snug text-text-primary group-hover:underline">
          {course.title}
        </p>
        <p className="truncate text-xs text-text-muted">{progress.lastLesson!.title}</p>
        <div className="mt-auto space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-text-muted">
            <span>Seu progresso</span>
            <span className="font-bold text-text-primary">
              {Math.round(progress.progressPercent)}%
            </span>
          </div>
          <div
            className="h-1.5 overflow-hidden rounded-full bg-bg-tertiary"
            role="progressbar"
            aria-label="Progresso do curso"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress.progressPercent)}
          >
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${progress.progressPercent}%` }}
            />
          </div>
          <p className="text-[11px] text-text-muted">
            Última atividade {formatRelativeTime(progress.lastWatchedAt)}
          </p>
        </div>
      </div>
    </Link>
  );
};
