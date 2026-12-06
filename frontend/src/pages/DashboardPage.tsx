import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle,
  FolderOpen,
  Play,
  Plus,
  Target,
  Users,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useCourses } from '../hooks/useApi';
import { Badge, Spinner } from '../components/ui';
import { CourseCover } from '../components/courses';
import type { Course } from '../types';
import { formatRelativeTime } from '../utils';

export const DashboardPage = () => {
  const { user } = useAuth();
  const { data, isLoading, error } = useCourses({ limit: 50 });
  const courses = data?.data ?? [];
  const ownedCourses = courses.filter((course) => course.isOwner);
  const sharedCourses = courses.filter((course) => !course.isOwner);
  const inProgressCount = courses.filter(
    (course) =>
      course.progress &&
      course.progress.progressPercent > 0 &&
      course.progress.progressPercent < 100
  ).length;
  const completedCount = courses.filter(
    (course) => course.progress?.progressPercent === 100
  ).length;
  const continueCourses = courses
    .filter(
      (course) =>
        course.progress &&
        course.progress.progressPercent > 0 &&
        course.progress.progressPercent < 100 &&
        course.progress.lastLesson
    )
    .sort(
      (a, b) =>
        new Date(b.progress!.lastWatchedAt).getTime() -
        new Date(a.progress!.lastWatchedAt).getTime()
    )
    .slice(0, 3);

  const resumeCourse = continueCourses[0];

  const activities = courses
    .flatMap((course) => {
      const items: Array<{
        id: string;
        icon: ReactNode;
        title: string;
        detail: string;
        date: string;
      }> = [];

      if (course.progress?.lastLesson && course.progress.lastWatchedAt) {
        items.push({
          id: `${course.id}-watched`,
          icon: <Play className="icon" />,
          title: 'Aula assistida',
          detail: `${course.title} · ${course.progress.lastLesson.title}`,
          date: course.progress.lastWatchedAt,
        });
      }
      if (course.progress?.progressPercent === 100) {
        items.push({
          id: `${course.id}-done`,
          icon: <Award className="icon" />,
          title: 'Curso concluído',
          detail: course.title,
          date: course.progress.lastWatchedAt,
        });
      }
      items.push({
        id: `${course.id}-updated`,
        icon: <BookOpen className="icon" />,
        title: 'Curso atualizado',
        detail: course.title,
        date: course.updatedAt,
      });

      return items;
    })
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 3);

  const goalCourse =
    continueCourses[continueCourses.length - 1] ??
    ownedCourses.find((course) => (course.progress?.progressPercent ?? 0) === 0);

  return (
    <div>
      <div className="app-head">
        <div>
          <h1>Olá, {user?.name?.split(' ')[0] || user?.login}</h1>
          <p>Veja como está sua jornada de aprendizado.</p>
        </div>
        <Link to="/cursos" className="btn secondary">
          Explorar cursos
          <ArrowRight className="icon" />
        </Link>
      </div>

      <section className="welcome">
        <div>
          <span className="eyebrow">Sua evolução importa</span>
          <h2>{resumeCourse ? 'Continue de onde parou.' : 'Comece sua biblioteca.'}</h2>
          <p>
            {resumeCourse
              ? 'Uma nova habilidade está a uma aula de distância.'
              : 'Crie seu primeiro curso, adicione aulas em vídeo e compartilhe com quem quiser.'}
          </p>
        </div>
        {resumeCourse ? (
          <Link
            to={`/courses/${resumeCourse.id}/lessons/${resumeCourse.progress!.lastLesson!.id}`}
            className="btn secondary"
          >
            <Play className="icon" />
            Retomar aprendizado
          </Link>
        ) : (
          <Link to="/courses/new" className="btn secondary">
            <Plus className="icon" />
            Criar curso
          </Link>
        )}
      </section>

      <div className="kpis">
        <div className="card kpi">
          <div className="kpi-top">
            Meus cursos
            <span className="stat-icon">
              <FolderOpen className="icon" />
            </span>
          </div>
          <strong>{ownedCourses.length}</strong>
          <small>Cursos criados por você</small>
        </div>
        <div className="card kpi">
          <div className="kpi-top">
            Em andamento
            <span className="stat-icon">
              <Play className="icon" />
            </span>
          </div>
          <strong>{inProgressCount}</strong>
          <small>Continue sua jornada</small>
        </div>
        <div className="card kpi">
          <div className="kpi-top">
            Concluídos
            <span className="stat-icon">
              <CheckCircle className="icon" />
            </span>
          </div>
          <strong>{completedCount}</strong>
          <small>Objetivos alcançados</small>
        </div>
        <div className="card kpi">
          <div className="kpi-top">
            Compartilhados
            <span className="stat-icon">
              <Users className="icon" />
            </span>
          </div>
          <strong>{sharedCourses.length}</strong>
          <small>Cursos com acesso recebido</small>
        </div>
      </div>

      {error && (
        <p className="notice" role="alert">
          Não foi possível carregar seus cursos.
        </p>
      )}

      <div className="dashboard-cols">
        <section>
          <div className="section-heading">
            <div>
              <h2>Continue aprendendo</h2>
              <p>Seus cursos em andamento.</p>
            </div>
            <Link to="/meus-cursos" className="text-link">
              Ver todos <ArrowRight className="icon" />
            </Link>
          </div>

          <div className="stack">
            {isLoading ? (
              <div className="flex min-h-48 items-center justify-center">
                <Spinner size="lg" />
              </div>
            ) : continueCourses.length === 0 ? (
              <div className="card empty">
                <span className="stat-icon">
                  <Play className="icon" />
                </span>
                <h3>Nenhum curso em andamento</h3>
                <p>Assista a uma aula para começar a acompanhar seu progresso.</p>
              </div>
            ) : (
              continueCourses.map((course) => <ContinueCard key={course.id} course={course} />)
            )}
          </div>
        </section>

        <section>
          <div className="section-heading">
            <div>
              <h2>Atividade recente</h2>
              <p>Suas últimas conquistas.</p>
            </div>
          </div>

          <div className="card activity">
            {activities.length === 0 ? (
              <p className="small">Nenhuma atividade registrada ainda.</p>
            ) : (
              activities.map((activity) => (
                <div className="activity-row" key={activity.id}>
                  <span className="stat-icon">{activity.icon}</span>
                  <div className="min-w-0">
                    <strong>{activity.title}</strong>
                    <small className="truncate">{activity.detail}</small>
                    <small>{formatRelativeTime(activity.date)}</small>
                  </div>
                </div>
              ))
            )}
          </div>

          {goalCourse && (
            <div className="card card-pad" style={{ marginTop: 18 }}>
              <span className="stat-icon">
                <Target className="icon" />
              </span>
              <h3 style={{ marginTop: 13 }}>Seu próximo objetivo</h3>
              <p style={{ margin: '8px 0 14px' }}>
                {goalCourse.progress && goalCourse.progress.progressPercent > 0
                  ? `Você está em ${Math.round(goalCourse.progress.progressPercent)}% de ${goalCourse.title}. Continue de onde parou.`
                  : `Comece o curso ${goalCourse.title} e acompanhe sua evolução.`}
              </p>
              <Link to="/meus-cursos" className="btn secondary block">
                Ver meus cursos
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

const ContinueCard = ({ course }: { course: Course }) => {
  const progress = course.progress!;
  return (
    <article className="card continue-card">
      <CourseCover title={course.title} thumbnailUrl={course.thumbnailUrl} />
      <div className="course-body">
        <div>
          <Badge variant="secondary">{course.isOwner ? 'Seu curso' : 'Compartilhado'}</Badge>
        </div>
        <h3>
          <Link to={`/courses/${course.id}/lessons/${progress.lastLesson!.id}`}>
            {course.title}
          </Link>
        </h3>
        <div className="progress-row">
          <span>Progresso do curso</span>
          <strong>{Math.round(progress.progressPercent)}%</strong>
        </div>
        <div className="progress">
          <span style={{ width: `${progress.progressPercent}%` }} />
        </div>
        <p className="small">{progress.lastLesson!.title}</p>
        <div className="card-bottom">
          <small>{course.lessonsCount} aulas no total</small>
          <Link
            to={`/courses/${course.id}/lessons/${progress.lastLesson!.id}`}
            className="btn primary sm"
          >
            <Play className="icon" />
            Continuar
          </Link>
        </div>
      </div>
    </article>
  );
};
