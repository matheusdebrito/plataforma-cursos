import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowDown, ArrowUp, ChevronLeft, Edit, Plus, Trash2, Video } from 'lucide-react';
import { AccessDenied, Button, Modal, Spinner } from '../components/ui';
import { LessonForm } from '../components/forms';
import { useCourse, useDeleteLesson, useLessons, useReorderLessons } from '../hooks/useApi';
import type { Lesson } from '../types';
import { formatDuration } from '../utils';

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
    <div>
      <div className="app-head">
        <div>
          <Link to={`/courses/${courseId}`} className="text-link small">
            <ChevronLeft className="icon" /> Voltar ao curso
          </Link>
          <h1 style={{ marginTop: 6 }}>Gerenciar aulas</h1>
          <p>
            {course?.title ?? 'Curso'} · {lessons.length}{' '}
            {lessons.length === 1 ? 'aula cadastrada' : 'aulas cadastradas'}
          </p>
        </div>
        <Button onClick={openCreate} leftIcon={<Plus className="icon" />}>
          Nova aula
        </Button>
      </div>

      {(error || actionError) && (
        <p className="field-error mb-4" role="alert">
          {actionError || 'Não foi possível carregar as aulas.'}
        </p>
      )}

      {lessons.length === 0 ? (
        <div className="card empty">
          <span className="stat-icon">
            <Video className="icon" />
          </span>
          <h3>Seu curso ainda não tem aulas</h3>
          <p>Adicione o primeiro vídeo e organize a sequência do curso.</p>
          <Button onClick={openCreate} leftIcon={<Plus className="icon" />}>
            Adicionar primeira aula
          </Button>
        </div>
      ) : (
        <div className="card table-card">
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Aula</th>
                  <th>Duração</th>
                  <th>Posição</th>
                  <th style={{ textAlign: 'right' }}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {lessons.map((lesson, index) => (
                  <tr key={lesson.id}>
                    <td>
                      <div className="table-course">
                        <span
                          className="mini-cover"
                          style={{ '--cover': '#171717' } as React.CSSProperties}
                        >
                          <Video className="icon" />
                        </span>
                        <strong>{lesson.title}</strong>
                      </div>
                    </td>
                    <td>{formatDuration(lesson.durationSeconds ?? 0)}</td>
                    <td>{lesson.orderIndex + 1}ª posição</td>
                    <td>
                      <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          onClick={() => moveLesson(index, -1)}
                          disabled={index === 0 || reorderLessons.isPending}
                          className="icon-button"
                          aria-label={`Mover ${lesson.title} para cima`}
                        >
                          <ArrowUp className="icon" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveLesson(index, 1)}
                          disabled={index === lessons.length - 1 || reorderLessons.isPending}
                          className="icon-button"
                          aria-label={`Mover ${lesson.title} para baixo`}
                        >
                          <ArrowDown className="icon" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingLesson(lesson);
                            setShowForm(true);
                          }}
                          className="icon-button"
                          aria-label={`Editar ${lesson.title}`}
                        >
                          <Edit className="icon" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingLesson(lesson)}
                          className="icon-button"
                          aria-label={`Excluir ${lesson.title}`}
                        >
                          <Trash2 className="icon" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="table-footer">
            <span>
              {lessons.length} {lessons.length === 1 ? 'aula' : 'aulas'} no curso
            </span>
            <small>Use as setas para reordenar</small>
          </div>
        </div>
      )}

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
        <p className="!mb-5">
          Excluir <strong>{deletingLesson?.title}</strong>? O vídeo armazenado também será removido
          e esta ação não pode ser desfeita.
        </p>
        <div className="modal-actions">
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
