import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  CheckCircle,
  Clock,
  GraduationCap,
  Play,
  Plus,
  Sparkles,
} from 'lucide-react';
import { usePublicCourses } from '../hooks/useApi';
import { Spinner } from '../components/ui';
import { PublicCourseCard } from '../components/courses';
import { PublicLayout } from '../components/layout/PublicLayout';

export const LandingPage = () => {
  const { data, isLoading } = usePublicCourses({ limit: 50 });
  const courses = data?.data ?? [];
  const featured = courses.slice(0, 3);
  const totalCourses = data?.meta.total ?? 0;
  const totalLessons = courses.reduce((total, course) => total + course.lessonsCount, 0);
  const firstCourse = courses[0];

  return (
    <PublicLayout active="inicio">
      <div className="wrap hero">
        <section className="hero-inner">
          <div className="hero-copy">
            <span className="eyebrow">Aprenda. Evolua. Transforme.</span>
            <h1>
              Seu próximo passo começa <span>com conhecimento.</span>
            </h1>
            <p>
              Cursos práticos, conteúdos organizados e uma experiência de aprendizado feita para o
              seu ritmo.
            </p>
            <div className="hero-actions">
              <Link to="/cursos" className="btn primary">
                Explorar cursos
                <ArrowRight className="icon" />
              </Link>
              <Link to="/login" className="btn secondary">
                Minha área
              </Link>
            </div>
            <div className="hero-meta">
              <span>
                <CheckCircle className="icon" /> Aulas no seu ritmo
              </span>
              <span>
                <CheckCircle className="icon" /> Aprendizado prático
              </span>
              <span>
                <CheckCircle className="icon" /> Acompanhamento de progresso
              </span>
            </div>
          </div>

          <div className="hero-art" aria-hidden="true">
            <div className="mock">
              <div className="mock-top">
                <span>Minha jornada</span>
                <div className="dots">
                  <i />
                  <i />
                  <i />
                </div>
              </div>
              <div className="mock-screen">
                <BookOpen className="icon" />
                <strong>{firstCourse ? firstCourse.title : 'Aprenda construindo.'}</strong>
                <small style={{ color: '#d8d8d8' }}>
                  {firstCourse
                    ? `${firstCourse.lessonsCount} aulas disponíveis`
                    : 'Sua próxima etapa começa aqui.'}
                </small>
              </div>
              <div className="mock-caption">Plataforma de Cursos</div>
              <div className="progress-row">
                <small>Conteúdo organizado</small>
                <strong>Acesso pelo link</strong>
              </div>
            </div>
            <div className="float-note">
              <span className="circle">
                <GraduationCap className="icon" />
              </span>
              <div>
                <strong>Aprenda no seu ritmo</strong>
                <small>Conteúdo sempre disponível</small>
              </div>
            </div>
          </div>
        </section>

        <div className="stat-strip">
          <div>
            <span className="stat-icon">
              <BookOpen className="icon" />
            </span>
            <div>
              <strong>
                {totalCourses} {totalCourses === 1 ? 'curso' : 'cursos'}
              </strong>
              <small>No catálogo público</small>
            </div>
          </div>
          <div>
            <span className="stat-icon">
              <Play className="icon" />
            </span>
            <div>
              <strong>{totalLessons} aulas</strong>
              <small>Em vídeo</small>
            </div>
          </div>
          <div>
            <span className="stat-icon">
              <Clock className="icon" />
            </span>
            <div>
              <strong>Acesso flexível</strong>
              <small>No seu ritmo</small>
            </div>
          </div>
          <div>
            <span className="stat-icon">
              <CheckCircle className="icon" />
            </span>
            <div>
              <strong>Progresso</strong>
              <small>Acompanhe sua evolução</small>
            </div>
          </div>
        </div>
      </div>

      <section className="wrap section">
        <div className="section-heading">
          <div>
            <h2>Cursos em destaque</h2>
            <p>Encontre o conteúdo certo para o seu próximo objetivo.</p>
          </div>
          <Link to="/cursos" className="btn secondary">
            Ver todos os cursos
            <ArrowRight className="icon" />
          </Link>
        </div>

        {isLoading ? (
          <div className="flex min-h-48 items-center justify-center">
            <Spinner size="lg" />
          </div>
        ) : featured.length === 0 ? (
          <div className="card empty">
            <span className="stat-icon">
              <Sparkles className="icon" />
            </span>
            <h3>Nenhum curso público ainda</h3>
            <p>Quando um criador publicar um curso, ele aparecerá aqui.</p>
            <Link to="/register" className="btn primary">
              <Plus className="icon" />
              Criar conta
            </Link>
          </div>
        ) : (
          <div className="three grid">
            {featured.map((course) => (
              <PublicCourseCard key={course.id} course={course} />
            ))}
          </div>
        )}
      </section>

      <div className="wrap section" style={{ paddingTop: 0 }}>
        <div className="cta">
          <div>
            <h2>Construa seu futuro, uma aula de cada vez.</h2>
            <p>Crie sua conta e comece sua jornada de aprendizado.</p>
          </div>
          <Link to="/register" className="btn primary">
            Começar agora
            <ArrowRight className="icon" />
          </Link>
        </div>
      </div>
    </PublicLayout>
  );
};
