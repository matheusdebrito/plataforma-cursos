import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Plus } from 'lucide-react';
import { useCourses } from '../hooks/useApi';
import { Spinner } from '../components/ui';
import { CourseCard } from '../components/courses';
import { clsx } from 'clsx';

type Filter = 'Todos' | 'Em andamento' | 'Concluídos';

export const MyCoursesPage = () => {
  const { data, isLoading } = useCourses({ limit: 50 });
  const [filter, setFilter] = useState<Filter>('Todos');
  const courses = data?.data ?? [];

  const filtered = courses.filter((course) => {
    const progress = course.progress?.progressPercent ?? 0;
    if (filter === 'Em andamento') return progress > 0 && progress < 100;
    if (filter === 'Concluídos') return progress === 100;
    return true;
  });

  return (
    <div>
      <div className="app-head">
        <div>
          <h1>Meus cursos</h1>
          <p>Acompanhe seu progresso e retome suas aulas.</p>
        </div>
        <Link to="/cursos" className="btn primary">
          <Plus className="icon" />
          Explorar catálogo
        </Link>
      </div>

      <div className="chips">
        {(['Todos', 'Em andamento', 'Concluídos'] as Filter[]).map((item) => (
          <button
            key={item}
            type="button"
            className={clsx('chip', filter === item && 'active')}
            onClick={() => setFilter(item)}
            aria-pressed={filter === item}
          >
            {item}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex min-h-48 items-center justify-center">
          <Spinner size="lg" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card empty">
          <span className="stat-icon">
            <BookOpen className="icon" />
          </span>
          <h3>Nenhum curso nesta lista</h3>
          <p>Explore o catálogo para encontrar novos conteúdos.</p>
          <Link to="/cursos" className="btn primary">
            Explorar cursos
          </Link>
        </div>
      ) : (
        <div className="three grid">
          {filtered.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  );
};
