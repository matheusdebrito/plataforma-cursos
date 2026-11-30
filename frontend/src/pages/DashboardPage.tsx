import { Link } from 'react-router-dom';
import { BookOpen, CheckCircle, Library, PlayCircle, GraduationCap } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useCourses, useDashboardSummary } from '../hooks/useApi';
import { Button, Spinner } from '../components/ui';
import { CourseCard, ContinueCard } from '../components/courses/CourseCard';

export function DashboardPage() {
  const { user } = useAuth();
  const summary = useDashboardSummary();
  const recent = useCourses({ limit: 6, sort: 'added' });
  const metrics = summary.data
    ? [
        { label: 'Cursos na biblioteca', value: summary.data.totalCourses, Icon: Library },
        { label: 'Em andamento', value: summary.data.inProgressCourses, Icon: PlayCircle },
        { label: 'Cursos concluídos', value: summary.data.completedCourses, Icon: GraduationCap },
        {
          label: 'Aulas concluídas de ' + summary.data.totalLessons,
          value: summary.data.completedLessons,
          Icon: CheckCircle,
        },
      ]
    : [];
  return (
    <div className="mx-auto max-w-[1440px] space-y-8 p-4 sm:p-6 lg:p-8">
      <header>
        <p className="text-sm font-medium text-primary">Minha Biblioteca</p>
        <h1 className="mt-1 break-words text-3xl font-semibold tracking-tight text-text-primary">
          Olá, {user?.name?.split(' ')[0] || user?.login || 'estudante'}
        </h1>
        <p className="mt-2 text-sm text-text-muted">
          Organize seus conteúdos e continue aprendendo no seu ritmo.
        </p>
      </header>
      {summary.isLoading ? (
        <div className="flex min-h-28 items-center justify-center" role="status">
          <Spinner size="lg" />
        </div>
      ) : summary.isError ? (
        <div role="alert" className="rounded-xl border border-error p-4 text-error-text">
          Não foi possível carregar o resumo.{' '}
          <Button size="sm" variant="secondary" onClick={() => void summary.refetch()}>
            Tentar novamente
          </Button>
        </div>
      ) : (
        <section aria-label="Resumo de estudos" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {metrics.map(({ label, value, Icon }) => (
            <div
              key={label}
              className="min-w-0 rounded-xl border border-border bg-bg-secondary p-4"
            >
              <Icon className="mb-3 text-primary" size={20} aria-hidden="true" />
              <p className="text-2xl font-semibold tabular-nums text-text-primary">{value}</p>
              <p className="mt-1 text-xs text-text-muted sm:text-sm">{label}</p>
            </div>
          ))}
        </section>
      )}
      {summary.data && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Continue de onde parou</h2>
          {summary.data.continueCourses.length ? (
            <div className="grid gap-3">
              {summary.data.continueCourses.map((course) => (
                <ContinueCard course={course} key={course.id} />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-border bg-bg-secondary p-6 text-sm text-text-muted">
              Nenhuma aula em andamento. Abra um curso da biblioteca para começar.
            </div>
          )}
        </section>
      )}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">Adicionados recentemente</h2>
          <Link className="text-sm font-medium text-primary" to="/courses">
            Ver biblioteca
          </Link>
        </div>
        {recent.isLoading ? (
          <div className="flex min-h-40 items-center justify-center">
            <Spinner />
          </div>
        ) : recent.isError ? (
          <div role="alert" className="rounded-xl border border-error p-4 text-error-text">
            Não foi possível carregar os cursos.{' '}
            <Button size="sm" variant="secondary" onClick={() => void recent.refetch()}>
              Tentar novamente
            </Button>
          </div>
        ) : recent.data?.data.length ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {recent.data.data.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-border bg-bg-secondary p-8 text-center">
            <BookOpen size={32} className="mx-auto text-primary" />
            <h3 className="mt-4 text-lg font-semibold">Comece sua biblioteca</h3>
            <p className="mb-5 mt-2 text-sm text-text-muted">
              Crie um curso para organizar suas aulas em vídeo.
            </p>
            <Link
              to="/courses/new"
              className="inline-flex rounded-lg bg-primary px-4 py-2 font-semibold text-primary-on"
            >
              Novo curso
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
