import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowDown, ArrowUp, ChevronLeft, Clock, Edit, Plus, Trash2, Video } from 'lucide-react';
import { Button, Card, CardContent, Modal, Spinner } from '../components/ui';
import { LessonForm } from '../components/forms';
import { useCourse, useDeleteLesson, useLessons, useReorderLessons } from '../hooks/useApi';
import type { Lesson } from '../types';
import { formatDuration } from '../utils';

type ApiFailure = { response?: { data?: { error?: string } } };

export const LessonsManagerPage = () => {
  const { id: courseId = '' } = useParams<{ id: string }>();
  const { data: course, isLoading: courseLoading } = useCourse(courseId);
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

  if (isLoading || courseLoading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!course || !(course.isOwner || course.permission === 'EDIT'))
    return (
      <div className="p-6">
        <p role="alert" className="mb-4">
          Você não possui permissão para gerenciar estas aulas.
        </p>
        <Link to={`/courses/${courseId}`} className="text-primary">
          Voltar ao curso
        </Link>
      </div>
    );

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 lg:p-8">
      <div className="rounded-2xl border border-border bg-bg-secondary p-5 shadow-sm sm:p-7">
        <Link
          to={`/courses/${courseId}`}
          className="mb-4 inline-flex items-center gap-1 text-sm text-text-muted transition-colors hover:text-primary"
        >
          <ChevronLeft className="h-4 w-4" /> Voltar ao curso
        </Link>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="mb-1 text-sm font-medium text-primary">Conteúdo do curso</p>
            <h1 className="text-2xl font-bold text-text-primary sm:text-3xl">Gerenciar aulas</h1>
            <p className="mt-2 text-text-muted">
              {course?.title ?? 'Curso'} · {lessons.length}{' '}
              {lessons.length === 1 ? 'aula' : 'aulas'}
            </p>
          </div>
          <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
            Nova aula
          </Button>
        </div>
      </div>

      {(error || actionError) && (
        <div
          role="alert"
          className="rounded-xl border border-error bg-error-light p-4 text-sm text-error-text"
        >
          {actionError || 'Não foi possível carregar as aulas.'}
        </div>
      )}

      <Card>
        <CardContent className="p-0">
          {lessons.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-light">
                <Video className="h-7 w-7 text-primary" />
              </div>
              <h2 className="font-semibold text-text-primary">Seu curso ainda não tem aulas</h2>
              <p className="mx-auto mb-5 mt-2 max-w-md text-sm text-text-muted">
                Adicione o primeiro vídeo. Depois você poderá editar, excluir e organizar a
                sequência.
              </p>
              <Button onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
                Adicionar primeira aula
              </Button>
            </div>
          ) : (
            <ol className="divide-y divide-border">
              {lessons.map((lesson, index) => (
                <li
                  key={lesson.id}
                  className="hover:bg-bg-tertiary/50 flex flex-col gap-4 p-4 transition-colors sm:flex-row sm:items-center"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-light font-semibold text-primary-text">
                      {index + 1}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-text-primary">{lesson.title}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-text-muted">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" />
                          {formatDuration(lesson.durationSeconds ?? 0)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Video className="h-3.5 w-3.5" />
                          Vídeo
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => moveLesson(index, -1)}
                      disabled={index === 0 || reorderLessons.isPending}
                      className="rounded-lg p-2 text-text-muted hover:bg-bg-tertiary hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-30"
                      aria-label={`Mover ${lesson.title} para cima`}
                    >
                      <ArrowUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveLesson(index, 1)}
                      disabled={index === lessons.length - 1 || reorderLessons.isPending}
                      className="rounded-lg p-2 text-text-muted hover:bg-bg-tertiary hover:text-text-primary disabled:cursor-not-allowed disabled:opacity-30"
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
                      className="rounded-lg p-2 text-text-muted hover:bg-bg-tertiary hover:text-primary"
                      aria-label={`Editar ${lesson.title}`}
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeletingLesson(lesson)}
                      className="rounded-lg p-2 text-text-muted hover:bg-error-light hover:text-error"
                      aria-label={`Excluir ${lesson.title}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </li>
              ))}
            </ol>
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
          nextOrderIndex={lessons.reduce((max, lesson) => Math.max(max, lesson.orderIndex + 1), 0)}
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
        <p className="mb-5 text-text-secondary">
          Excluir <strong>{deletingLesson?.title}</strong>? O vídeo armazenado também será removido
          e esta ação não pode ser desfeita.
        </p>
        <div className="flex justify-end gap-3">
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
