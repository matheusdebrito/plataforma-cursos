import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  SkipBack,
  SkipForward,
  ChevronLeft,
  ChevronRight,
  CheckCircle,
} from 'lucide-react';
import { useCourse, useLesson, useCompleteLesson, useUpdateVideoPosition } from '../hooks/useApi';
import { Spinner } from '../components/ui';
import { formatDuration } from '../utils';
import { clsx } from 'clsx';

export const LessonPlayerPage = () => {
  const { id: courseId, lessonId } = useParams<{ id: string; lessonId: string }>();
  const navigate = useNavigate();
  const { data: lesson, isLoading: lessonLoading } = useLesson(courseId!, lessonId!);
  const { data: course } = useCourse(courseId!);
  const completeLesson = useCompleteLesson();
  const updatePosition = useUpdateVideoPosition();

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [progress, setProgress] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressUpdateTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const isCompleted = lesson?.progress?.completed;

  useEffect(() => {
    if (lesson?.videoUrl && videoRef.current) {
      const saved = localStorage.getItem(`video_pos_${lessonId}`);
      const initialPosition = lesson.progress?.watchedSeconds ?? (saved ? parseInt(saved, 10) : 0);
      videoRef.current.currentTime = initialPosition;
    }
  }, [lessonId, lesson?.progress?.watchedSeconds, lesson?.videoUrl]);

  useEffect(
    () => () => {
      if (progressUpdateTimeout.current) clearTimeout(progressUpdateTimeout.current);
    },
    []
  );

  const handleLoadedMetadata = () => {
    if (videoRef.current) setDuration(videoRef.current.duration);
  };

  const savePosition = (time: number) => {
    if (progressUpdateTimeout.current) clearTimeout(progressUpdateTimeout.current);
    progressUpdateTimeout.current = setTimeout(() => {
      localStorage.setItem(`video_pos_${lessonId}`, Math.floor(time).toString());
      updatePosition.mutate({ lessonId: lessonId!, watchedSeconds: Math.floor(time) });
    }, 2000);
  };

  const handleTimeUpdateWithSave = () => {
    if (videoRef.current) {
      const time = videoRef.current.currentTime;
      setCurrentTime(time);
      setProgress((time / duration) * 100);
      savePosition(time);
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
    if (duration && currentTime >= duration * 0.9) completeLesson.mutate(lessonId!);
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (videoRef.current && duration) {
      const rect = e.currentTarget.getBoundingClientRect();
      const percent = (e.clientX - rect.left) / rect.width;
      const newTime = percent * duration;
      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);
      setProgress(percent * 100);
      savePosition(newTime);
    }
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.pause();
      else videoRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
      setIsMuted(!isMuted);
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.volume = vol;
      videoRef.current.muted = vol === 0;
    }
    setVolume(vol);
    setIsMuted(vol === 0);
  };

  const toggleFullscreen = () => {
    const player = document.querySelector('.video-player-container');
    if (player && !isFullscreen) player.requestFullscreen?.();
    else if (isFullscreen) document.exitFullscreen?.();
    setIsFullscreen(!isFullscreen);
  };

  const skip = (seconds: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime = Math.max(
        0,
        Math.min(duration, videoRef.current.currentTime + seconds)
      );
    }
  };

  if (lessonLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h2 className="mb-2">Aula não encontrada</h2>
        <p className="mb-5">A aula que você procura não existe ou foi removida.</p>
        <Link to={`/courses/${courseId}`} className="btn primary">
          Voltar ao curso
        </Link>
      </div>
    );
  }

  const lessons = course?.lessons ?? [];
  const currentIndex = lessons.findIndex((item) => item.id === lessonId);
  const completedCount = lessons.filter((item) => item.progress?.completed).length;
  const coursePercent = lessons.length ? Math.round((completedCount / lessons.length) * 100) : 0;

  return (
    <div>
      <header className="lesson-header">
        <div className="left">
          <Link to={`/courses/${courseId}`} className="icon-button" aria-label="Voltar ao curso">
            <ChevronLeft className="icon" />
          </Link>
          <strong>{course?.title ?? 'Curso'}</strong>
        </div>
        <div className="right">
          <small>
            {completedCount} de {lessons.length} aulas concluídas
          </small>
          <div style={{ width: 100 }}>
            <div className="progress">
              <span style={{ width: `${coursePercent}%` }} />
            </div>
          </div>
          <strong>{coursePercent}%</strong>
        </div>
      </header>

      <main className="lesson-layout" id="main-content" tabIndex={-1}>
        <section className="lesson-main">
          <div className="breadcrumbs">
            <Link to={`/courses/${courseId}`}>Meus cursos</Link>
            <ChevronRight className="icon" />
            <span>
              Aula {currentIndex + 1} de {lessons.length}
            </span>
          </div>

          <div
            className={clsx(
              'video-player-container player',
              isFullscreen && 'fixed inset-0 z-50 rounded-none'
            )}
            style={{ display: 'block' }}
          >
            <div className="relative flex aspect-video w-full items-center justify-center">
              <video
                ref={videoRef}
                src={lesson.videoUrl || ''}
                onLoadedMetadata={handleLoadedMetadata}
                onTimeUpdate={handleTimeUpdateWithSave}
                onEnded={handleEnded}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onWaiting={() => setIsPlaying(false)}
                className="h-full w-full object-contain"
                playsInline
              />

              {!lesson.videoUrl && (
                <div className="player-content absolute inset-0">
                  <h2>Vídeo não disponível</h2>
                  <p>Este vídeo ainda não foi enviado.</p>
                </div>
              )}

              {!isPlaying && lesson.videoUrl && (
                <button
                  type="button"
                  onClick={togglePlay}
                  className="play absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
                  aria-label="Reproduzir"
                >
                  <Play className="icon" />
                </button>
              )}

              <div className="player-bottom">
                <div
                  className="relative mb-2.5 h-1.5 cursor-pointer"
                  onClick={handleSeek}
                  role="slider"
                  aria-label="Posição do vídeo"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(progress)}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowRight') {
                      e.preventDefault();
                      skip(5);
                    }
                    if (e.key === 'ArrowLeft') {
                      e.preventDefault();
                      skip(-5);
                    }
                  }}
                >
                  <div className="h-full w-full overflow-hidden rounded-full bg-white/20">
                    <div
                      className="h-full rounded-full bg-white transition-all duration-100"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                <div className="player-tools">
                  <span>
                    {formatDuration(currentTime)} / {formatDuration(duration)}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => skip(-10)}
                      className="p-1 transition-colors hover:text-white"
                      aria-label="Voltar 10 segundos"
                    >
                      <SkipBack className="icon" />
                    </button>
                    <button
                      type="button"
                      onClick={togglePlay}
                      className="p-1 transition-colors hover:text-white"
                      aria-label={isPlaying ? 'Pausar' : 'Reproduzir'}
                    >
                      {isPlaying ? <Pause className="icon" /> : <Play className="icon" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => skip(10)}
                      className="p-1 transition-colors hover:text-white"
                      aria-label="Avançar 10 segundos"
                    >
                      <SkipForward className="icon" />
                    </button>
                    <button
                      type="button"
                      onClick={toggleMute}
                      className="p-1 transition-colors hover:text-white"
                      aria-label={isMuted ? 'Ativar som' : 'Mutar'}
                    >
                      {isMuted || volume === 0 ? (
                        <VolumeX className="icon" />
                      ) : (
                        <Volume2 className="icon" />
                      )}
                    </button>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={volume}
                      onChange={handleVolumeChange}
                      className="hidden w-20 sm:block"
                      aria-label="Volume"
                    />
                    <button
                      type="button"
                      onClick={toggleFullscreen}
                      className="p-1 transition-colors hover:text-white"
                      aria-label={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
                    >
                      {isFullscreen ? <Minimize className="icon" /> : <Maximize className="icon" />}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="lesson-title">
            <div>
              <h1>{lesson.title}</h1>
              <p>
                Aula {currentIndex + 1} · {course?.title}
                {lesson.durationSeconds ? ` · ${formatDuration(lesson.durationSeconds)}` : ''}
              </p>
            </div>
            {!isCompleted && (
              <button
                type="button"
                className="btn primary"
                onClick={() => completeLesson.mutate(lessonId!)}
                disabled={completeLesson.isPending}
              >
                <CheckCircle className="icon" />
                {completeLesson.isPending ? 'Salvando...' : 'Marcar como concluída'}
              </button>
            )}
            {isCompleted && (
              <span className="pill green">
                <CheckCircle className="icon" style={{ width: 14, height: 14 }} />
                Aula concluída
              </span>
            )}
          </div>

          <div className="tab-content">
            <h3>Sobre esta aula</h3>
            <p>{lesson.description || 'Esta aula ainda não possui descrição.'}</p>
          </div>

          <div
            className="flex justify-between gap-2 border-t border-border"
            style={{ paddingTop: 18 }}
          >
            <button
              type="button"
              className="btn secondary"
              disabled={currentIndex <= 0}
              onClick={() => {
                if (currentIndex > 0) {
                  navigate(`/courses/${courseId}/lessons/${lessons[currentIndex - 1].id}`);
                }
              }}
            >
              <ChevronLeft className="icon" />
              Anterior
            </button>
            <button
              type="button"
              className="btn primary"
              disabled={currentIndex >= lessons.length - 1}
              onClick={() => {
                if (currentIndex < lessons.length - 1) {
                  navigate(`/courses/${courseId}/lessons/${lessons[currentIndex + 1].id}`);
                }
              }}
            >
              Próxima aula
              <ChevronRight className="icon" />
            </button>
          </div>
        </section>

        <aside className="lesson-side">
          <h2>Conteúdo do curso</h2>
          <div className="progress-row" style={{ marginTop: 10 }}>
            <span>Seu progresso</span>
            <strong>{coursePercent}%</strong>
          </div>
          <div className="progress">
            <span style={{ width: `${coursePercent}%` }} />
          </div>

          <div className="stack-sm" style={{ marginTop: 15 }}>
            {lessons.map((item, index) => {
              const itemCompleted = item.progress?.completed;
              const itemWatched = item.progress?.watchedSeconds || 0;
              const itemPercent = item.durationSeconds
                ? Math.round((itemWatched / item.durationSeconds) * 100)
                : 0;
              const isCurrent = item.id === lessonId;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(`/courses/${courseId}/lessons/${item.id}`)}
                  className={clsx('lesson-item', isCurrent && 'current')}
                  aria-current={isCurrent ? 'true' : undefined}
                >
                  {itemCompleted ? (
                    <CheckCircle className="icon done" />
                  ) : (
                    <Play className="icon" />
                  )}
                  <span className="truncate">
                    {index + 1}. {item.title}
                  </span>
                  <small>
                    {itemPercent > 0 && !itemCompleted
                      ? `${itemPercent}%`
                      : formatDuration(item.durationSeconds || 0)}
                  </small>
                </button>
              );
            })}
          </div>
        </aside>
      </main>
    </div>
  );
};
