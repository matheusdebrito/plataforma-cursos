import { useParams, Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { CourseForm } from '../components/forms';

export const CourseFormPage = () => {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="space-y-6">
      <div>
        <Link
          to={id ? `/courses/${id}` : '/'}
          className="mb-2 inline-flex items-center gap-1 text-xs font-semibold text-text-muted transition-colors hover:text-text-primary"
        >
          <ChevronLeft className="h-4 w-4" /> {id ? 'Voltar ao curso' : 'Voltar à visão geral'}
        </Link>
        <h1 className="text-[27px] font-extrabold tracking-[-0.04em] text-text-primary sm:text-[31px]">
          {id ? 'Editar curso' : 'Criar curso'}
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          {id
            ? 'Atualize as informações, a visibilidade e a capa do curso.'
            : 'Defina as informações principais. As aulas poderão ser organizadas depois.'}
        </p>
      </div>

      <CourseForm />
    </div>
  );
};
