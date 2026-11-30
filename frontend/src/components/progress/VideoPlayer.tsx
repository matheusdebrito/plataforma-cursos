import { useRef, useEffect, useCallback, useState } from 'react';
import { useUpdateVideoPosition, useCompleteLesson } from '../../hooks/useApi';
import { formatDuration } from '../../utils';
import { clsx } from 'clsx';

interface VideoPlayerProps {
  lessonId: string;
  videoUrl: string;
  durationSeconds?: number;
  onEnded?: () => void;
  className?: string;
}

export const VideoPlayer = ({
  lessonId,
  videoUrl,
  onEnded,
  className,
}: VideoPlayerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const { mutate: updatePosition } = useUpdateVideoPosition();
  const { mutate: completeLesson } = useCompleteLesson();
  const [watchedSeconds, setWatchedSeconds] = useState(0);
  const savePositionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [progress, setProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);
  const controlsTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Carregar posição salva
  useEffect(() => {
    const saved = localStorage.getItem(`video_pos_${lessonId}`);
    if (saved && videoRef.current) {
      videoRef.current.currentTime = parseInt(saved, 10);
    }
  }, [lessonId]);

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
    }
  };

  const handleTimeUpdate = useCallback(() => {
    if (!videoRef.current) return;
    const time = videoRef.current.currentTime;
    setCurrentTime(time);
    setWatchedSeconds(Math.floor(time));
    setProgress((time / duration) * 100);
  }, [duration]);

  // Salva posição (debounced para API)
  useEffect(() => {
    if (watchedSeconds > 0) {
      localStorage.setItem(`video_pos_${lessonId}`, watchedSeconds.toString());
      if (savePositionTimer.current) clearTimeout(savePositionTimer.current);
      savePositionTimer.current = setTimeout(() => {
        updatePosition({ lessonId, watchedSeconds });
      }, 2000);
    }
    return () => {
      if (savePositionTimer.current) clearTimeout(savePositionTimer.current);
    };
  }, [watchedSeconds, lessonId, updatePosition]);

  const handleEnded = () => {
    setIsPlaying(false);
    if (duration && watchedSeconds >= duration * 0.9) {
      completeLesson(lessonId);
      onEnded?.();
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

  const toggleFullscreen = () => {
    const container = videoRef.current?.parentElement;
    if (container && !isFullscreen) {
      container.requestFullscreen?.();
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

  // Auto-hide controls
  useEffect(() => {
    if (isPlaying) {
      setShowControls(true);
      if (controlsTimeout.current) clearTimeout(controlsTimeout.current);
      controlsTimeout.current = setTimeout(() => setShowControls(false), 3000);
    }
    return () => {
      if (controlsTimeout.current) clearTimeout(controlsTimeout.current);
    };
  }, [isPlaying]);

  return (
    <div
      className={clsx(
        'relative aspect-video w-full overflow-hidden rounded-lg bg-black',
        className
      )}
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => setShowControls(false)}
    >
      <video
        ref={videoRef}
        src={videoUrl}
        onLoadedMetadata={handleLoadedMetadata}
        onTimeUpdate={handleTimeUpdate}
        onEnded={handleEnded}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onWaiting={() => setIsPlaying(false)}
        onClick={togglePlay}
        className="h-full w-full object-contain"
        playsInline
      />

      {!videoUrl && (
        <div className="absolute inset-0 flex items-center justify-center text-white">
          <div className="text-center">
            <span className="mb-2 block text-xl">Vídeo não disponível</span>
            <p className="text-gray-400">Este vídeo ainda não foi enviado.</p>
          </div>
        </div>
      )}

      {/* Custom Controls */}
      <div
        className={clsx(
          'absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4',
          'transition-opacity duration-300',
          showControls ? 'opacity-100' : 'pointer-events-none opacity-0'
        )}
      >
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
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M11 17l-5-5m0 0l5-5m-5 5h12"
                />
              </svg>
            </button>
            <button
              onClick={togglePlay}
              className="rounded-full bg-white/10 p-3 transition-colors hover:bg-white/20"
              aria-label={isPlaying ? 'Pausar' : 'Reproduzir'}
            >
              {isPlaying ? (
                <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              ) : (
                <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M8 5v14l11-7z" />
                </svg>
              )}
            </button>
            <button
              onClick={() => skip(10)}
              className="p-2 text-white/80 transition-colors hover:text-white"
              aria-label="Avançar 10s"
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 17l5-5m0 0l-5-5m5 5H6"
                />
              </svg>
            </button>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={toggleMute}
              className="p-2 text-white/80 transition-colors hover:text-white"
              aria-label={isMuted ? 'Ativar som' : 'Mutar'}
            >
              {isMuted || volume === 0 ? (
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2"
                  />
                </svg>
              ) : (
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z"
                  />
                </svg>
              )}
            </button>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={volume}
              onChange={(e) => {
                const vol = parseFloat(e.target.value);
                setVolume(vol);
                if (videoRef.current) {
                  videoRef.current.volume = vol;
                  videoRef.current.muted = vol === 0;
                }
                setIsMuted(vol === 0);
              }}
              className="h-1 w-20 cursor-pointer appearance-none rounded-full bg-white/20 accent-primary"
            />
            <button
              onClick={toggleFullscreen}
              className="p-2 text-white/80 transition-colors hover:text-white"
              aria-label={isFullscreen ? 'Sair tela cheia' : 'Tela cheia'}
            >
              {isFullscreen ? (
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 8V4m0 0h4M4 4h4m0 0l3 3m-3 0V8m0 0l-3-3m3 3h4m-4 0l3-3m0 0l-3 3m-3 0v4"
                  />
                </svg>
              ) : (
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 8V4m0 0h4M4 4h4m0 0l3 3m-3 0V8m0 0l-3-3m3 3h4m-4 0l3-3m0 0l-3 3m-3 0v4"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Progress Saved Indicator */}
      {watchedSeconds > 0 && (
        <div className="absolute bottom-8 left-4 rounded bg-black/50 px-2 py-1 text-sm text-white/80">
          Retomado em {formatDuration(watchedSeconds)}
        </div>
      )}
    </div>
  );
};
