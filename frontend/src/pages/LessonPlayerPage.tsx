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
  Clock,
  CheckCircle,
} from 'lucide-react';
import { useCourse, useLesson, useCompleteLesson, useUpdateVideoPosition } from '../hooks/useApi';
import { Button, Spinner, Badge } from '../components/ui';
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

  // Carrega posição salva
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

  // Atualiza duração quando metadados carregam
  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  // Salva posição (debounced)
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
    if (duration && currentTime >= duration * 0.9) {
      completeLesson.mutate(lessonId!);
    }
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
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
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
    if (player && !isFullscreen) {
      player.requestFullscreen?.();
    } else if (isFullscreen) {
      document.exitFullscreen?.();
    }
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

  const handleLessonClick = (targetLessonId: string) => {
    navigate(`/courses/${courseId}/lessons/${targetLessonId}`);
  };

  if (lessonLoading) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h2 className="mb-2 text-xl font-bold text-text-primary">Aula não encontrada</h2>
        <p className="mb-5 text-sm text-text-muted">
          A aula que você procura não existe ou foi removida.
        </p>
        <Link to={`/courses/${courseId}`}>
          <Button>Voltar ao curso</Button>
        </Link>
      </div>
    );
  }

  const lessons = course?.lessons ?? [];
  const completedCount = lessons.filter((item) => item.progress?.completed).length;
  const coursePercent = lessons.length ? Math.round((completedCount / lessons.length) * 100) : 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            to={`/courses/${courseId}`}
            className="grid h-9 w-9 flex-none place-items-center rounded-md border border-border bg-bg-secondary text-text-secondary transition-colors hover:bg-bg-primary hover:text-text-primary"
            aria-label="Voltar ao curso"
          >
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <div className="min-w-0">
            <p className="truncate text-[15px] font-bold text-text-primary">
              {course?.title ?? 'Curso'}
            </p>
            <p className="truncate text-xs text-text-muted">
              Aula {Math.max(1, lessons.findIndex((item) => item.id === lessonId) + 1)} de{' '}
              {lessons.length}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden text-xs text-text-muted sm:block">
            {completedCount} de {lessons.length} aulas concluídas
          </span>
          <div
            className="hidden h-1.5 w-24 overflow-hidden rounded-full bg-bg-tertiary sm:block"
            role="progressbar"
            aria-label="Progresso do curso"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={coursePercent}
          >
            <div
              className="h-full rounded-full bg-primary"
              style={{ width: `${coursePercent}%` }}
            />
          </div>
          <strong className="text-sm font-bold text-text-primary">{coursePercent}%</strong>
          {isCompleted && (
            <Badge variant="success" size="sm">
              Concluída
            </Badge>
          )}
        </div>
      </div>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_335px]">
        <div className="min-w-0 space-y-5">
          <div
            className={clsx(
              'video-player-container relative overflow-hidden rounded-xl bg-[#171717]',
              isFullscreen && 'fixed inset-0 z-50 rounded-none'
            )}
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
                <div className="absolute inset-0 flex items-center justify-center text-white">
                  <div className="text-center">
                    <span className="mb-1 block text-lg font-semibold">Vídeo não disponível</span>
                    <p className="text-sm text-white/60">Este vídeo ainda não foi enviado.</p>
                  </div>
                </div>
              )}

              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3 sm:p-4">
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

                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-xs text-white/75">
                    {formatDuration(currentTime)} / {formatDuration(duration)}
                  </span>

                  <div className="flex flex-1 items-center justify-center gap-3">
                    <button
                      type="button"
                      onClick={() => skip(-10)}
                      className="rounded-md p-2 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                      aria-label="Voltar 10 segundos"
                    >
                      <SkipBack className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={togglePlay}
                      className="grid h-11 w-11 place-items-center rounded-full bg-white text-[#171717] shadow-lg transition-colors hover:bg-white/90"
                      aria-label={isPlaying ? 'Pausar' : 'Reproduzir'}
                    >
                      {isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => skip(10)}
                      className="rounded-md p-2 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                      aria-label="Avançar 10 segundos"
                    >
                      <SkipForward className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={toggleMute}
                      className="rounded-md p-2 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                      aria-label={isMuted ? 'Ativar som' : 'Mutar'}
                    >
                      {isMuted || volume === 0 ? (
                        <VolumeX className="h-5 w-5" />
                      ) : (
                        <Volume2 className="h-5 w-5" />
                      )}
                    </button>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.1"
                      value={volume}
                      onChange={handleVolumeChange}
                      className="hidden h-1 w-16 cursor-pointer appearance-none rounded-full bg-white/25 accent-white sm:block [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
                      aria-label="Volume"
                    />
                    <button
                      type="button"
                      onClick={toggleFullscreen}
                      className="rounded-md p-2 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
                      aria-label={isFullscreen ? 'Sair da tela cheia' : 'Tela cheia'}
                    >
                      {isFullscreen ? (
                        <Minimize className="h-5 w-5" />
                      ) : (
                        <Maximize className="h-5 w-5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <h2 className="text-[26px] font-extrabold leading-tight tracking-[-0.03em] text-text-primary">
                {lesson.title}
              </h2>
              <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-text-muted">
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {lesson.durationSeconds
                    ? formatDuration(lesson.durationSeconds)
                    : 'Duração não informada'}
                </span>
                <span>Aula do curso {course?.title ? `· ${course.title}` : ''}</span>
              </div>
            </div>

            {!isCompleted && (
              <Button
                onClick={() => completeLesson.mutate(lessonId!)}
                loading={completeLesson.isPending}
                leftIcon={<CheckCircle className="h-4 w-4" />}
                className="flex-none"
              >
                Marcar como concluída
              </Button>
            )}
          </div>

          {lesson.description && (
            <div className="rounded-xl border border-border bg-bg-secondary p-5 shadow-md">
              <h3 className="text-sm font-bold text-text-primary">Sobre esta aula</h3>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-text-secondary">
                {lesson.description}
              </p>
            </div>
          )}
        </div>

        <aside className="rounded-xl border border-border bg-bg-secondary shadow-md">
          <div className="border-b border-border p-4">
            <h2 className="text-base font-bold text-text-primary">Conteúdo do curso</h2>
            <div className="mt-2 flex items-center justify-between text-[11px] text-text-muted">
              <span>Seu progresso</span>
              <strong className="text-text-primary">{coursePercent}%</strong>
            </div>
            <div
              className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-bg-tertiary"
              role="progressbar"
              aria-label="Progresso do curso"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={coursePercent}
            >
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${coursePercent}%` }}
              />
            </div>
          </div>

          <div className="max-h-[calc(100vh-260px)] overflow-y-auto">
            {lessons.map((item, index) => {
              const itemProgress = item.progress;
              const itemCompleted = itemProgress?.completed;
              const itemWatched = itemProgress?.watchedSeconds || 0;
              const itemPercent = item.durationSeconds
                ? Math.round((itemWatched / item.durationSeconds) * 100)
                : 0;
              const isCurrent = item.id === lessonId;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleLessonClick(item.id)}
                  aria-current={isCurrent ? 'true' : undefined}
                  className={clsx(
                    'flex w-full items-center gap-2.5 border-b border-border px-4 py-3 text-left text-xs transition-colors last:border-b-0',
                    isCurrent
                      ? 'bg-bg-primary font-bold text-text-primary shadow-[inset_3px_0_0_0_var(--color-accent)]'
                      : 'text-text-secondary hover:bg-bg-primary'
                  )}
                >
                  {itemCompleted ? (
                    <CheckCircle className="h-4 w-4 flex-none text-success" />
                  ) : (
                    <span className="grid h-4 w-4 flex-none place-items-center">
                      {isCurrent ? (
                        <Play className="h-3.5 w-3.5" />
                      ) : (
                        <span className="text-[10px] font-semibold text-text-muted">
                          {index + 1}
                        </span>
                      )}
                    </span>
                  )}
                  <span className="min-w-0 flex-1 truncate">{item.title}</span>
                  <small className="flex-none text-[10px] text-text-muted">
                    {itemPercent > 0 && !itemCompleted
                      ? `${itemPercent}%`
                      : formatDuration(item.durationSeconds || 0)}
                  </small>
                </button>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
};
