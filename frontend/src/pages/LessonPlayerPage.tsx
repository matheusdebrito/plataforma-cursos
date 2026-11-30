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
      <div className="flex h-screen items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="p-6 text-center">
        <h2 className="mb-2 text-xl font-semibold">Aula não encontrada</h2>
        <Link to={`/courses/${courseId}`}>
          <Button variant="primary">Voltar ao Curso</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col bg-bg-primary">
      {/* Header */}
      <header className="flex items-center justify-between border-b border-border bg-bg-secondary px-4 py-3">
        <div className="flex items-center gap-4">
          <Link
            to={`/courses/${courseId}`}
            className="rounded-lg p-2 transition-colors hover:bg-bg-tertiary"
          >
            <ChevronLeft className="h-5 w-5 text-text-secondary" />
          </Link>
          <div>
            <h1 className="max-w-xs truncate font-semibold text-text-primary">{course?.title}</h1>
            <p className="max-w-xs truncate text-xs text-text-muted">{lesson?.title}</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Badge variant={isCompleted ? 'success' : 'warning'} size="sm">
            {isCompleted ? 'Concluída' : 'Em progresso'}
          </Badge>
          <Button variant="ghost" size="sm" onClick={() => navigate(`/courses/${courseId}`)}>
            Voltar ao Curso
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex flex-1 flex-col overflow-hidden lg:flex-row">
        {/* Video Player */}
        <div
          className={clsx(
            'video-player-container relative flex flex-1 flex-col bg-black',
            isFullscreen && 'fixed inset-0 z-50 lg:static lg:z-auto'
          )}
        >
          <div className="relative flex aspect-video w-full flex-1 items-center justify-center">
            <video
              ref={videoRef}
              src={lesson?.videoUrl || ''}
              onLoadedMetadata={handleLoadedMetadata}
              onTimeUpdate={handleTimeUpdateWithSave}
              onEnded={handleEnded}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onWaiting={() => setIsPlaying(false)}
              className="h-full w-full object-contain"
              playsInline
            />

            {lessonLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                <Spinner size="lg" color="white" />
              </div>
            )}

            {!lesson?.videoUrl && (
              <div className="absolute inset-0 flex items-center justify-center text-white">
                <div className="text-center">
                  <span className="mb-2 block text-xl">Vídeo não disponível</span>
                  <p className="text-gray-400">Este vídeo ainda não foi enviado.</p>
                </div>
              </div>
            )}

            {/* Custom Controls */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
              {/* Progress Bar */}
              <div className="relative mb-3 h-2 cursor-pointer" onClick={handleSeek}>
                <div className="h-full w-full overflow-hidden rounded-full bg-white/20">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-100"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <div
                  className="absolute left-0 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary opacity-0 shadow-lg transition-opacity hover:opacity-100"
                  style={{ left: `${progress}%` }}
                />
              </div>

              {/* Time & Controls */}
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm text-white/80">
                    {formatDuration(currentTime)} / {formatDuration(duration)}
                  </span>
                </div>

                <div className="flex flex-1 items-center justify-center gap-4">
                  <button
                    onClick={() => skip(-10)}
                    className="p-2 text-white/80 transition-colors hover:text-white"
                    aria-label="Voltar 10s"
                  >
                    <SkipBack className="h-5 w-5" />
                  </button>
                  <button
                    onClick={togglePlay}
                    className="rounded-full bg-white/10 p-3 transition-colors hover:bg-white/20"
                    aria-label={isPlaying ? 'Pausar' : 'Reproduzir'}
                  >
                    {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
                  </button>
                  <button
                    onClick={() => skip(10)}
                    className="p-2 text-white/80 transition-colors hover:text-white"
                    aria-label="Avançar 10s"
                  >
                    <SkipForward className="h-5 w-5" />
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={toggleMute}
                    className="p-2 text-white/80 transition-colors hover:text-white"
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
                    className="h-1 w-20 cursor-pointer appearance-none rounded-full bg-white/20 accent-primary"
                  />
                  <button
                    onClick={toggleFullscreen}
                    className="p-2 text-white/80 transition-colors hover:text-white"
                    aria-label={isFullscreen ? 'Sair tela cheia' : 'Tela cheia'}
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

        {/* Sidebar - Lesson List & Info */}
        <aside className="flex hidden flex-col border-l border-border bg-bg-secondary lg:flex lg:w-80">
          {/* Lesson Info */}
          <div className="border-b border-border p-4">
            <h2 className="font-semibold text-text-primary">{lesson?.title}</h2>
            <p className="mt-1 text-sm text-text-muted">{lesson?.description}</p>
            <div className="mt-3 flex items-center gap-3 text-xs text-text-muted">
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {lesson?.durationSeconds
                  ? formatDuration(lesson.durationSeconds)
                  : 'Duração não definida'}
              </span>
              {isCompleted && (
                <Badge variant="success" size="sm">
                  Concluída
                </Badge>
              )}
            </div>
          </div>

          {/* Lesson List */}
          <div className="flex-1 overflow-y-auto">
            <div className="border-b border-border px-4 py-2">
              <h3 className="font-medium text-text-primary">Aulas do Curso</h3>
            </div>
            <div className="space-y-1 p-2">
              {course?.lessons?.map((l, i) => {
                const lProgress = l.progress;
                const lCompleted = lProgress?.completed;
                const lWatched = lProgress?.watchedSeconds || 0;
                const lPercent = l.durationSeconds
                  ? Math.round((lWatched / l.durationSeconds) * 100)
                  : 0;

                return (
                  <button
                    key={l.id}
                    onClick={() => handleLessonClick(l.id)}
                    className={clsx(
                      'flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors',
                      l.id === lessonId
                        ? 'bg-primary/10 border border-primary'
                        : 'hover:bg-bg-tertiary'
                    )}
                  >
                    <div
                      className={clsx(
                        'flex h-8 w-8 items-center justify-center rounded-full border-2',
                        'flex-shrink-0 text-sm font-medium',
                        lCompleted
                          ? 'border-success bg-success text-white'
                          : lPercent > 0
                            ? 'border-warning text-warning'
                            : 'border-border text-text-muted'
                      )}
                    >
                      {lCompleted ? (
                        <CheckCircle className="h-4 w-4" />
                      ) : lPercent > 0 ? (
                        `${lPercent}%`
                      ) : (
                        i + 1
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium text-text-primary">{l.title}</p>
                      <p className="text-xs text-text-muted">
                        {formatDuration(l.durationSeconds || 0)}
                      </p>
                    </div>
                    {lCompleted && <CheckCircle className="h-4 w-4 text-success" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Complete Button */}
          {!isCompleted && (
            <div className="border-t border-border p-4">
              <Button
                fullWidth
                onClick={() => completeLesson.mutate(lessonId!)}
                loading={completeLesson.isPending}
                leftIcon={<CheckCircle className="h-4 w-4" />}
              >
                Marcar como Concluída
              </Button>
            </div>
          )}
        </aside>
      </main>
    </div>
  );
};
