import { useEffect, useState } from 'react';
import { ChevronRight, Search } from 'lucide-react';
import { usePublicCourses } from '../hooks/useApi';
import { Button, Spinner } from '../components/ui';
import { PublicCourseCard } from '../components/courses';
import { PublicLayout } from '../components/layout/PublicLayout';
import { Link } from 'react-router-dom';

export const CatalogPage = () => {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sort, setSort] = useState<'recent' | 'title'>('recent');

  useEffect(() => {
    const timeout = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timeout);
  }, [search]);

  const { data, isLoading } = usePublicCourses({
    limit: 50,
    search: debouncedSearch || undefined,
    sort,
  });
  const courses = data?.data ?? [];
  const total = data?.meta.total ?? 0;

  return (
    <PublicLayout active="cursos">
      <div className="wrap">
        <div className="page-head">
          <div className="breadcrumbs">
            <Link to="/">Início</Link>
            <ChevronRight className="icon" />
            <span>Cursos</span>
          </div>
          <span className="eyebrow">Catálogo</span>
          <h1>Explore todos os cursos</h1>
          <p>Encontre a próxima habilidade que você quer desenvolver.</p>
        </div>

        <div className="catalog-controls">
          <label className="searchbox">
            <Search className="icon" />
            <span className="sr-only">Buscar cursos</span>
            <input
              placeholder="Buscar por curso ou assunto..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>

          <select
            className="select"
            value={sort}
            onChange={(e) => setSort(e.target.value as 'recent' | 'title')}
            aria-label="Ordenar cursos"
          >
            <option value="recent">Mais recentes</option>
            <option value="title">Nome: A–Z</option>
          </select>
        </div>

        <div id="catalog-results">
          <div className="result-count">
            {total} {total === 1 ? 'curso encontrado' : 'cursos encontrados'}
          </div>

          {isLoading ? (
            <div className="flex min-h-48 items-center justify-center">
              <Spinner size="lg" />
            </div>
          ) : courses.length === 0 ? (
            <div className="card empty">
              <span className="stat-icon">
                <Search className="icon" />
              </span>
              <h3>Nenhum curso encontrado</h3>
              <p>Tente outra busca ou limpe os filtros.</p>
              <Button
                onClick={() => {
                  setSearch('');
                  setSort('recent');
                }}
              >
                Limpar filtros
              </Button>
            </div>
          ) : (
            <div className="three grid">
              {courses.map((course) => (
                <PublicCourseCard key={course.id} course={course} />
              ))}
            </div>
          )}
        </div>
        <div style={{ height: 48 }} />
      </div>
    </PublicLayout>
  );
};
