import { useEffect, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { RotateCcw, RotateCw } from 'lucide-react';
import { Button } from '../ui';
import { useUpdateVideoPosition } from '../../hooks/useApi';
import { useAuth } from '../../hooks/useAuth';
import { sameSession, sessionBoundary } from '../../services/api';
import type { LessonProgress } from '../../types/course';
import { createPositionWriter } from './positionWriter';

interface VideoPlayerProps {
  lessonId: string;
  videoUrl: string;
  durationSeconds?: number;
  initialProgress?: LessonProgress;
  onEnded?: () => void;
  className?: string;
}

type LocalPosition = { seconds: number; at: number };

export function VideoPlayer({
  lessonId,
  videoUrl,
  initialProgress,
  onEnded,
  className,
}: VideoPlayerProps) {
  const video = useRef<HTMLVideoElement>(null);
  const { user } = useAuth();
  const key = 'cursos:position:' + (user?.id ?? '') + ':' + lessonId;
  const { mutateAsync } = useUpdateVideoPosition();
  const boundary = useRef(sessionBoundary());
  const mounted = useRef(true);
  const restored = useRef(false);
  const latest = useRef<number | undefined>(undefined);
  const lastRequest = useRef(Date.now());
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [mediaError, setMediaError] = useState(false);
  const [ready, setReady] = useState(false);
  const [speed, setSpeed] = useState(1);
  const writer = useRef<ReturnType<typeof createPositionWriter> | null>(null);

  if (!writer.current) {
    writer.current = createPositionWriter(
      async (seconds) => {
        if (!user?.id || !sameSession(boundary.current)) throw new Error('Sessão alterada');
        await mutateAsync({ lessonId, watchedSeconds: seconds });
        try {
          const stored = JSON.parse(localStorage.getItem(key) || 'null') as LocalPosition | null;
          if (stored?.seconds === seconds) localStorage.removeItem(key);
        } catch {
          /* a posição no servidor já está salva */
        }
      },
      (next) => {
        if (mounted.current) setStatus(next);
      }
    );
  }

  const submit = () => {
    if (latest.current === undefined || !sameSession(boundary.current)) return;
    lastRequest.current = Date.now();
    void writer.current?.submit(latest.current);
  };

  useEffect(() => {
    mounted.current = true;
    const onPageHide = () => submit();
    window.addEventListener('pagehide', onPageHide);
    return () => {
      mounted.current = false;
      window.removeEventListener('pagehide', onPageHide);
      submit();
    };
    // A instância é remontada por aula/URL. O último valor reside na ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function restore() {
    const el = video.current;
    if (!el || restored.current || !Number.isFinite(el.duration)) return;
    restored.current = true;
    let seconds = latest.current ?? initialProgress?.watchedSeconds ?? 0;
    try {
      const stored = JSON.parse(localStorage.getItem(key) || 'null') as LocalPosition | null;
      const serverAt = initialProgress ? Date.parse(initialProgress.updatedAt) : 0;
      if (
        stored &&
        Number.isFinite(stored.seconds) &&
        stored.seconds >= 0 &&
        stored.at > serverAt
      ) {
        seconds = stored.seconds;
      }
    } catch {
      /* fallback para a posição persistida no servidor */
    }
    el.currentTime = Math.min(Math.max(0, seconds), el.duration);
    el.playbackRate = speed;
    setReady(true);
  }

  function remember(flush = false) {
    const el = video.current;
    if (
      !el ||
      !restored.current ||
      !Number.isFinite(el.currentTime) ||
      !sameSession(boundary.current)
    )
      return;
    const seconds = Math.floor(el.currentTime);
    if (latest.current !== seconds) {
      latest.current = seconds;
      try {
        localStorage.setItem(key, JSON.stringify({ seconds, at: Date.now() }));
      } catch {
        /* servidor permanece disponível */
      }
    }
    if (flush || Date.now() - lastRequest.current >= 15000) submit();
  }

  const seek = (offset: number) => {
    const el = video.current;
    if (el && Number.isFinite(el.duration))
      el.currentTime = Math.max(0, Math.min(el.duration, el.currentTime + offset));
  };

  if (!videoUrl)
    return (
      <div className="flex aspect-video items-center justify-center rounded-xl bg-bg-tertiary p-4 text-text-muted">
        Vídeo não disponível.
      </div>
    );

  return (
    <div className={clsx('space-y-3', className)}>
      <video
        ref={video}
        src={videoUrl}
        controls
        playsInline
        preload="metadata"
        aria-label="Vídeo da aula"
        className="aspect-video w-full rounded-xl bg-black object-contain"
        onLoadedMetadata={restore}
        onTimeUpdate={() => remember()}
        onPause={() => remember(true)}
        onSeeked={() => remember(true)}
        onEnded={() => {
          remember(true);
          onEnded?.();
        }}
        onError={() => {
          setMediaError(true);
          setReady(false);
        }}
        onRateChange={() => {
          if (video.current) setSpeed(video.current.playbackRate);
        }}
      />
      {mediaError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-error bg-error-light p-3 text-sm text-error"
        >
          <span>Não foi possível carregar o vídeo. Verifique o arquivo e a sessão.</span>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              restored.current = false;
              setMediaError(false);
              video.current?.load();
            }}
          >
            Tentar novamente
          </Button>
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-bg-secondary p-3">
        <Button
          size="sm"
          variant="secondary"
          disabled={!ready}
          onClick={() => seek(-10)}
          leftIcon={<RotateCcw size={15} />}
        >
          10 s
        </Button>
        <Button
          size="sm"
          variant="secondary"
          disabled={!ready}
          onClick={() => seek(10)}
          leftIcon={<RotateCw size={15} />}
        >
          10 s
        </Button>
        <label className="flex items-center gap-2 text-sm text-text-secondary">
          Velocidade
          <select
            disabled={!ready}
            className="rounded-lg border border-border bg-bg-primary p-2 text-text-primary"
            value={speed}
            onChange={(event) => {
              const value = Number(event.target.value);
              setSpeed(value);
              if (video.current) video.current.playbackRate = value;
            }}
          >
            {[0.5, 0.75, 1, 1.25, 1.5, 1.75, 2].map((value) => (
              <option key={value} value={value}>
                {value}×
              </option>
            ))}
          </select>
        </label>
        <span role="status" className="ml-auto text-xs text-text-muted">
          {status === 'saving'
            ? 'Salvando posição…'
            : status === 'saved'
              ? 'Posição salva'
              : status === 'error'
                ? 'Não foi possível sincronizar'
                : 'Salvamento automático'}
        </span>
        {status === 'error' && (
          <Button size="sm" variant="ghost" onClick={submit}>
            Tentar salvar
          </Button>
        )}
      </div>
    </div>
  );
}
