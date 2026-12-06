import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowDown, ArrowUp, ChevronLeft, Clock, Edit, Plus, Trash2, Video } from 'lucide-react';
import { Button, Card, CardContent, Modal, Spinner, AccessDenied } from '../components/ui';
import { LessonForm } from '../components/forms';
import { useCourse, useDeleteLesson, useLessons, useReorderLessons } from '../hooks/useApi';
import type { Lesson } from '../types';
import { formatDuration } from '../utils';
import { clsx } from 'clsx';

type ApiFailure = { response?: { data?: { error?: string } } };

export const LessonsManagerPage = () => {
  const { id: courseId = '' } = useParams<{ id: string }>();
  const { data: course } = useCourse(courseId);
  const { data: lessons = [], isLoading, error } = useLessons(courseId);
  const deleteLesson = useDeleteLesson(courseId);
  const reorderLessons = useReorderLessons(courseId);
  const [showForm, setShowForm] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [deletingLesson, setDeletingLesson] = useState<Lesson | null>(null);
  const [actionError, setActionError] = useState('');

  const closeForm = () => {
    setShowForm(false);
    setEditingLesson(null);
  };

  const openCreate = () => {
    setActionError('');
    setEditingLesson(null);
    setShowForm(true);
  };

  const confirmDelete = async () => {
    if (!deletingLesson) return;
    setActionError('');
    try {
      await deleteLesson.mutateAsync(deletingLesson.id);
      setDeletingLesson(null);
    } catch (caught: unknown) {
      const failure = caught as ApiFailure;
      setActionError(failure.response?.data?.error ?? 'Não foi possível excluir a aula.');
    }
  };

  const moveLesson = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= lessons.length) return;
    const reordered = [...lessons];
    [reordered[index], reordered[targetIndex]] = [reordered[targetIndex], reordered[index]];
    try {
      await reorderLessons.mutateAsync(
        reordered.map((lesson, orderIndex) => ({ id: lesson.id, orderIndex }))
      );
    } catch (caught: unknown) {
      const failure = caught as ApiFailure;
      setActionError(failure.response?.data?.error ?? 'Não foi possível reordenar as aulas.');
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  const canManage = Boolean(course?.isOwner || course?.permission === 'EDIT');

  if (course && !canManage) {
    return (
      <AccessDenied
        title="Sem permissão para gerenciar aulas"
        message="Seu acesso a este curso é somente de visualização."
        backTo={`/courses/${courseId}`}
        backLabel="Voltar ao curso"
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            to={`/courses/${courseId}`}
            className="mb-2 inline-flex items-center gap-1 text-xs font-semibold text-text-muted transition-colors hover:text-text-primary"
          >
            <ChevronLeft className="h-4 w-4" /> Voltar ao curso
          </Link>
          <h1 className="text-[27px] font-extrabold tracking-[-0.04em] text-text-primary sm:text-[31px]">
            Gerenciar aulas
          </h1>
          <p className="mt-1 text-sm text-text-secondary">
            {course?.title ?? 'Curso'} · {lessons.length}{' '}
            {lessons.length === 1 ? 'aula cadastrada' : 'aulas cadastradas'}
          </p>
        </div>
        <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
          Nova aula
        </Button>
      </div>

      {(error || actionError) && (
        <div
          role="alert"
          className="border-error/30 rounded-md border bg-error-light p-4 text-sm text-error-text"
        >
          {actionError || 'Não foi possível carregar as aulas.'}
        </div>
      )}

      <Card padding="none">
        <CardContent className="p-0">
          {lessons.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-xl bg-bg-tertiary text-text-primary">
                <Video className="h-6 w-6" />
              </span>
              <h2 className="mt-4 font-bold text-text-primary">Seu curso ainda não tem aulas</h2>
              <p className="mx-auto mb-5 mt-1.5 max-w-md text-sm text-text-muted">
                Adicione o primeiro vídeo. Depois você poderá editar, excluir e organizar a
                sequência.
              </p>
              <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
                Adicionar primeira aula
              </Button>
            </div>
          ) : (
            <>
              <div className="hidden grid-cols-[minmax(0,1fr)_120px_100px_150px] items-center gap-3 border-b border-border bg-bg-primary px-5 py-3 text-[10px] font-bold uppercase tracking-[0.08em] text-text-muted md:grid">
                <span>Aula</span>
                <span>Duração</span>
                <span>Posição</span>
                <span className="text-right">Ações</span>
              </div>

              <ol>
                {lessons.map((lesson, index) => (
                  <li
                    key={lesson.id}
                    className={clsx(
                      'grid grid-cols-1 items-center gap-3 border-b border-border px-4 py-3.5 last:border-b-0',
                      'md:grid-cols-[minmax(0,1fr)_120px_100px_150px] md:px-5',
                      'hover:bg-bg-primary/60 transition-colors'
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid h-9 w-9 flex-none place-items-center rounded-lg bg-bg-tertiary text-sm font-bold text-text-primary">
                        {index + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-text-primary">
                          {lesson.title}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-text-muted md:hidden">
                          <Clock className="h-3.5 w-3.5" />
                          {formatDuration(lesson.durationSeconds ?? 0)}
                        </p>
                      </div>
                    </div>

                    <div className="hidden items-center gap-1.5 text-xs text-text-muted md:flex">
                      <Clock className="h-3.5 w-3.5" />
                      {formatDuration(lesson.durationSeconds ?? 0)}
                    </div>

                    <div className="hidden text-xs text-text-muted md:block">
                      {lesson.orderIndex + 1}ª posição
                    </div>

                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => moveLesson(index, -1)}
                        disabled={index === 0 || reorderLessons.isPending}
                        className="grid h-8 w-8 place-items-center rounded-md border border-border text-text-muted transition-colors hover:bg-bg-tertiary hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-30"
                        aria-label={`Mover ${lesson.title} para cima`}
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveLesson(index, 1)}
                        disabled={index === lessons.length - 1 || reorderLessons.isPending}
                        className="grid h-8 w-8 place-items-center rounded-md border border-border text-text-muted transition-colors hover:bg-bg-tertiary hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-30"
                        aria-label={`Mover ${lesson.title} para baixo`}
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingLesson(lesson);
                          setShowForm(true);
                        }}
                        className="grid h-8 w-8 place-items-center rounded-md border border-border text-text-muted transition-colors hover:bg-bg-tertiary hover:text-text-primary"
                        aria-label={`Editar ${lesson.title}`}
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingLesson(lesson)}
                        className="grid h-8 w-8 place-items-center rounded-md border border-border text-text-muted transition-colors hover:bg-error-light hover:text-error-text"
                        aria-label={`Excluir ${lesson.title}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ol>

              <div className="flex items-center justify-between gap-3 border-t border-border bg-bg-primary px-5 py-3 text-[11px] text-text-muted">
                <span>
                  {lessons.length} {lessons.length === 1 ? 'aula' : 'aulas'} no curso
                </span>
                <span>Use as setas para reordenar</span>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Modal
        isOpen={showForm}
        onClose={closeForm}
        title={editingLesson ? 'Editar aula' : 'Nova aula'}
        size="lg"
      >
        <LessonForm
          courseId={courseId}
          initialData={editingLesson}
          onSubmit={closeForm}
          onCancel={closeForm}
        />
      </Modal>

      <Modal
        isOpen={Boolean(deletingLesson)}
        onClose={() => setDeletingLesson(null)}
        title="Excluir aula"
        size="sm"
      >
        <p className="mb-5 text-sm text-text-secondary">
          Excluir <strong className="text-text-primary">{deletingLesson?.title}</strong>? O vídeo
          armazenado também será removido e esta ação não pode ser desfeita.
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setDeletingLesson(null)}>
            Cancelar
          </Button>
          <Button variant="danger" onClick={confirmDelete} loading={deleteLesson.isPending}>
            Excluir aula
          </Button>
        </div>
      </Modal>
    </div>
  );
};
