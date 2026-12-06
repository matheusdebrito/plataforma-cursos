import { Link, useParams } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { ShareCourseForm } from '../components/forms';
import { AccessDenied, Spinner } from '../components/ui';
import { useCourse } from '../hooks/useApi';

export const ShareCoursePage = () => {
  const { id } = useParams<{ id: string }>();
  const { data: course, isLoading } = useCourse(id ?? '');

  if (isLoading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (course && !course.isOwner) {
    return (
      <AccessDenied
        title="Somente o criador pode compartilhar"
        message="Apenas quem criou o curso pode gerenciar os acessos."
        backTo={`/courses/${id}`}
        backLabel="Voltar ao curso"
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          to={`/courses/${id}`}
          className="mb-2 inline-flex items-center gap-1 text-xs font-semibold text-text-muted transition-colors hover:text-text-primary"
        >
          <ChevronLeft className="h-4 w-4" /> Voltar ao curso
        </Link>
        <h1 className="text-[27px] font-extrabold tracking-[-0.04em] text-text-primary sm:text-[31px]">
          Compartilhar curso
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Gerencie quem pode visualizar ou editar este curso.
        </p>
      </div>

      <ShareCourseForm />
    </div>
  );
};
