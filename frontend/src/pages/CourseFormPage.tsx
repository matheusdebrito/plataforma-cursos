import { useParams } from 'react-router-dom';
import { CourseForm } from '../components/forms';

export const CourseFormPage = () => {
  const { id } = useParams<{ id: string }>();
  return (
    <div className="mx-auto max-w-3xl p-4 lg:p-8">
      <div className="mb-6">
        <p className="text-sm font-semibold text-primary">
          {id ? 'Configurações' : 'Novo conteúdo'}
        </p>
        <h1 className="mt-1 text-3xl font-bold text-text-primary">
          {id ? 'Editar curso' : 'Criar curso'}
        </h1>
        <p className="mt-2 text-text-muted">
          Defina as informações principais. As aulas poderão ser organizadas depois.
        </p>
      </div>
      <div className="rounded-2xl border border-border bg-bg-secondary p-5 shadow-sm sm:p-7">
        <CourseForm key={id ?? 'new'} />
      </div>
    </div>
  );
};
