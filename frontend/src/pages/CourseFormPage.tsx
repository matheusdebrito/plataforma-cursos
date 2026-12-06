import { Link, useParams } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { CourseForm } from '../components/forms';

export const CourseFormPage = () => {
  const { id } = useParams<{ id: string }>();

  return (
    <div>
      <div className="app-head">
        <div>
          <Link to={id ? `/courses/${id}` : '/'} className="text-link small">
            <ChevronLeft className="icon" /> {id ? 'Voltar ao curso' : 'Voltar à visão geral'}
          </Link>
          <h1 style={{ marginTop: 6 }}>{id ? 'Editar curso' : 'Novo curso'}</h1>
          <p>
            {id
              ? 'Organize as informações, a visibilidade e a capa do curso.'
              : 'Defina as informações principais. As aulas poderão ser organizadas depois.'}
          </p>
        </div>
      </div>

      <CourseForm />
    </div>
  );
};
