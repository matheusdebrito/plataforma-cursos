import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Pencil, ListVideo, Trash2, Library } from 'lucide-react';
import { useCourses, useDeleteCourse } from '../hooks/useApi';
import { Button, Spinner } from '../components/ui';
import { ConfirmModal } from '../components/ui/Modal';
import { CourseCard, Cover } from '../components/courses/CourseCard';
import type { Course, CourseStatus, CourseListParams } from '../types/course';

export function CourseCollectionPage({ management = false }: { management?: boolean }) {
  const [input, setInput] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<CourseStatus | ''>('');
  const [sort, setSort] = useState<NonNullable<CourseListParams['sort']>>('updated');
  const [scope, setScope] = useState<'all' | 'owned' | 'shared'>('all');
  const [page, setPage] = useState(1);
  const [deleting, setDeleting] = useState<Course | null>(null);
  const [actionError, setActionError] = useState('');
  const deleteCourse = useDeleteCourse();
  const list = useCourses({
    page,
    limit: 12,
    search: search || undefined,
    status: status || undefined,
    sort,
    shared: management || scope === 'owned' ? false : scope === 'shared' ? true : undefined,
  });
  const meta = list.data?.meta;
  useEffect(() => {
    if (meta && page > Math.max(1, meta.totalPages)) setPage(Math.max(1, meta.totalPages));
  }, [meta, page]);
  const confirmDelete = async () => {
    if (!deleting || deleteCourse.isPending) return;
    setActionError('');
    try {
      await deleteCourse.mutateAsync(deleting.id);
      setDeleting(null);
    } catch {
      setActionError('Não foi possível excluir o curso. Tente novamente.');
    }
  };
  const control =
    'min-h-10 w-full rounded-lg border border-border bg-bg-primary px-3 text-sm text-text-primary sm:w-auto';
  const action =
    'inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-border px-3 text-sm font-medium text-text-primary hover:bg-bg-tertiary';

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 p-4 sm:p-6 lg:p-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">
            {management ? 'Gerenciar cursos' : 'Meus cursos'}
          </h1>
          <p className="mt-2 text-sm text-text-muted">
            {management
              ? 'Edite seus cursos e organize o conteúdo das aulas.'
              : 'Encontre seus cursos e acompanhe o que está estudando.'}
          </p>
        </div>
        {management && (
          <Link
            to="/courses/new"
            className="inline-flex min-h-10 items-center justify-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-on"
          >
            Novo curso
          </Link>
        )}
      </header>
      <div className="space-y-3 rounded-xl border border-border bg-bg-secondary p-4">
        <form
          className="flex flex-wrap items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            setSearch(input.trim());
            setPage(1);
          }}
        >
          <label htmlFor="course-search" className="sr-only">
            Pesquisar cursos
          </label>
          <div className="flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-border bg-bg-primary px-3">
            <Search size={18} className="shrink-0 text-text-muted" />
            <input
              id="course-search"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Buscar por título ou descrição"
              maxLength={200}
              className="min-h-10 min-w-0 flex-1 bg-transparent text-sm text-text-primary outline-none"
            />
          </div>
          <Button type="submit">Buscar</Button>
          {(input || search) && (
            <Button
              variant="ghost"
              onClick={() => {
                setInput('');
                setSearch('');
                setPage(1);
              }}
            >
              Limpar
            </Button>
          )}
        </form>
        <div className="flex flex-wrap gap-3">
          <label className="flex min-w-0 flex-1 flex-col gap-1 text-xs text-text-muted sm:flex-none">
            Status
            <select
              className={control}
              value={status}
              onChange={(e) => {
                setStatus(e.target.value as CourseStatus | '');
                setPage(1);
              }}
            >
              <option value="">Todos</option>
              <option value="not-started">Não iniciados</option>
              <option value="in-progress">Em andamento</option>
              <option value="completed">Concluídos</option>
            </select>
          </label>
          <label className="flex min-w-0 flex-1 flex-col gap-1 text-xs text-text-muted sm:flex-none">
            Ordenação
            <select
              className={control}
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as NonNullable<CourseListParams['sort']>);
                setPage(1);
              }}
            >
              <option value="updated">Última atualização</option>
              <option value="added">Mais recentes</option>
              <option value="title">Título A–Z</option>
            </select>
          </label>
          {!management && (
            <label className="flex min-w-0 flex-1 flex-col gap-1 text-xs text-text-muted sm:flex-none">
              Acesso
              <select
                className={control}
                value={scope}
                onChange={(e) => {
                  setScope(e.target.value as typeof scope);
                  setPage(1);
                }}
              >
                <option value="all">Todos os cursos</option>
                <option value="owned">Meus cursos</option>
                <option value="shared">Compartilhados</option>
              </select>
            </label>
          )}
        </div>
      </div>
      {actionError && (
        <p role="alert" className="rounded-lg bg-error-light p-3 text-sm text-error-text">
          {actionError}
        </p>
      )}
      {list.isLoading ? (
        <div className="flex min-h-48 items-center justify-center" role="status">
          <Spinner size="lg" />
        </div>
      ) : list.isError ? (
        <div role="alert" className="rounded-xl border border-error p-5">
          <p>Não foi possível carregar os cursos.</p>
          <Button variant="secondary" onClick={() => void list.refetch()}>
            Tentar novamente
          </Button>
        </div>
      ) : (
        <>
          <p className="text-sm text-text-muted">
            {meta?.total ?? 0} curso(s) encontrado(s){list.isFetching && ' · Atualizando...'}
          </p>
          {!list.data?.data.length ? (
            <div className="rounded-xl border border-dashed border-border bg-bg-secondary p-8 text-center">
              <Library className="mx-auto mb-3 text-primary" size={32} />
              <h2 className="text-lg font-semibold">Nenhum curso encontrado</h2>
              <p className="mt-2 text-sm text-text-muted">
                Altere os filtros ou adicione um novo curso.
              </p>
            </div>
          ) : management ? (
            <div className="divide-y divide-border rounded-xl border border-border bg-bg-secondary">
              {list.data.data.map((course) => (
                <article
                  key={course.id}
                  className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center"
                >
                  <Link
                    to={`/courses/${course.id}`}
                    className="flex min-w-0 flex-1 items-center gap-3"
                  >
                    <Cover
                      url={course.thumbnailUrl}
                      className="aspect-video w-24 shrink-0 rounded-lg"
                    />
                    <div className="min-w-0">
                      <h2 className="break-words text-base font-semibold">{course.title}</h2>
                      <p className="mt-1 text-sm text-text-muted">
                        {course.lessonsCount} aulas · {course.isPublic ? 'Público' : 'Privado'}
                      </p>
                    </div>
                  </Link>
                  <div className="flex flex-wrap gap-2">
                    <Link className={action} to={`/courses/${course.id}/edit`}>
                      <Pencil size={16} />
                      Editar
                    </Link>
                    <Link className={action} to={`/courses/${course.id}/lessons`}>
                      <ListVideo size={16} />
                      Aulas
                    </Link>
                    <Button
                      variant="outline"
                      className="border-error text-error"
                      disabled={deleteCourse.isPending}
                      onClick={() => {
                        setActionError('');
                        setDeleting(course);
                      }}
                      leftIcon={<Trash2 size={16} />}
                    >
                      Excluir
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {list.data.data.map((course) => (
                <CourseCard key={course.id} course={course} />
              ))}
            </div>
          )}
          {!!meta && meta.totalPages > 1 && (
            <nav
              aria-label="Paginação dos cursos"
              className="flex flex-wrap items-center justify-between gap-3"
            >
              <Button
                variant="secondary"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Anterior
              </Button>
              <span className="text-sm text-text-muted">
                Página {page} de {meta.totalPages}
              </span>
              <Button
                variant="secondary"
                disabled={page >= meta.totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Próxima
              </Button>
            </nav>
          )}
        </>
      )}
      <ConfirmModal
        isOpen={!!deleting}
        onClose={() => {
          if (!deleteCourse.isPending) setDeleting(null);
        }}
        onConfirm={() => void confirmDelete()}
        title="Excluir curso permanentemente?"
        message={`“${deleting?.title ?? ''}” e suas aulas serão excluídos. Ainda não há lixeira nesta versão. Esta ação não pode ser desfeita.`}
        confirmText="Excluir permanentemente"
        variant="danger"
        loading={deleteCourse.isPending}
      />
    </div>
  );
}

export const CourseLibraryPage = () => <CourseCollectionPage />;
export const CoursesManagerPage = () => <CourseCollectionPage management />;
