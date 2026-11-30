import { useState, useEffect } from 'react';
import { Loader2, Video, X, FileVideo } from 'lucide-react';
import { useCreateLesson, useUpdateLesson } from '../../hooks/useApi';
import { Button, Input, Textarea } from '../ui';
import { clsx } from 'clsx';
import type { Lesson, LessonFormData } from '../../types';

interface LessonFormProps {
  courseId: string;
  initialData?: Lesson | null;
  nextOrderIndex?: number;
  onSubmit?: () => void;
  onCancel?: () => void;
}

export const LessonForm = ({
  courseId: propCourseId,
  initialData,
  nextOrderIndex = 0,
  onSubmit,
  onCancel,
}: LessonFormProps) => {
  const courseId = propCourseId;
  const isEditing = Boolean(initialData);
  const createLesson = useCreateLesson(courseId);
  const updateLesson = useUpdateLesson(courseId);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    orderIndex: nextOrderIndex,
  });
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreview, setVideoPreview] = useState<string | null>(null);
  const [existingVideo, setExistingVideo] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    setFormData({
      title: initialData?.title ?? '',
      description: initialData?.description ?? '',
      orderIndex: initialData?.orderIndex ?? nextOrderIndex,
    });
    setExistingVideo(initialData?.videoUrl ?? null);
    setVideoFile(null);
    setVideoPreview(null);
    setErrors({});
  }, [initialData, nextOrderIndex]);

  useEffect(
    () => () => {
      if (videoPreview) URL.revokeObjectURL(videoPreview);
    },
    [videoPreview]
  );

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type, checked } = e.target as HTMLInputElement;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? parseInt(value) || 0 : value,
    }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const allowedTypes = ['video/mp4', 'video/webm', 'video/quicktime'];
      if (!allowedTypes.includes(file.type)) {
        setErrors((prev) => ({ ...prev, video: 'Formato não suportado. Use MP4, WebM ou MOV' }));
        return;
      }
      if (file.size > 500 * 1024 * 1024) {
        setErrors((prev) => ({ ...prev, video: 'O vídeo deve ter no máximo 500MB' }));
        return;
      }
      setVideoFile(file);
      setVideoPreview(URL.createObjectURL(file));
      setUploadProgress(0);
      setErrors((prev) => ({ ...prev, video: '' }));
    }
  };

  const removeVideo = () => {
    setVideoFile(null);
    setVideoPreview(null);
    setExistingVideo(initialData?.videoUrl ?? null);
    setErrors((prev) => ({ ...prev, video: '' }));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.title.trim()) newErrors.title = 'Título é obrigatório';
    if (formData.title.length > 200) newErrors.title = 'Título deve ter no máximo 200 caracteres';
    if (!isEditing && !videoFile && !existingVideo) newErrors.video = 'Vídeo é obrigatório';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const payload: LessonFormData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        orderIndex: formData.orderIndex,
        ...(videoFile ? { video: videoFile } : {}),
      };

      if (isEditing && initialData) {
        await updateLesson.mutateAsync({ lessonId: initialData.id, data: payload });
      } else {
        await createLesson.mutateAsync(payload);
      }
      onSubmit?.();
    } catch (err: unknown) {
      const apiError = err as {
        response?: {
          data?: { details?: Array<{ field: string; message: string }>; error?: string };
        };
      };
      if (apiError.response?.data?.details) {
        const fieldErrors: Record<string, string> = {};
        apiError.response.data.details.forEach((detail) => {
          fieldErrors[detail.field.replace('body.', '')] = detail.message;
        });
        setErrors(fieldErrors);
      } else {
        setErrors({ form: apiError.response?.data?.error || 'Erro ao salvar aula' });
      }
    } finally {
      setIsLoading(false);
      setUploadProgress(0);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      {errors.form && (
        <div
          className="rounded-lg border border-error bg-error-light p-4 text-sm text-error"
          role="alert"
        >
          {errors.form}
        </div>
      )}

      <Input
        label="Título da Aula"
        name="title"
        type="text"
        value={formData.title}
        onChange={handleChange}
        placeholder="Ex: 1. Introdução ao TypeScript"
        error={errors.title}
        maxLength={200}
        fullWidth
      />

      <Textarea
        label="Descrição"
        name="description"
        value={formData.description}
        onChange={handleChange}
        placeholder="Descreva o que será abordado nesta aula..."
        rows={3}
        fullWidth
      />

      <div>
        <label className="mb-2 block text-sm font-medium text-text-secondary">Ordem da Aula</label>
        <select
          name="orderIndex"
          value={formData.orderIndex}
          onChange={handleChange}
          className="w-full rounded-lg border border-border bg-bg-primary px-4 py-2.5 text-text-primary focus:border-transparent focus:outline-none focus:ring-2 focus:ring-primary"
        >
          {[...Array(Math.max(50, nextOrderIndex + 1, formData.orderIndex + 1))].map((_, i) => (
            <option key={i} value={i}>
              {i + 1}ª posição
            </option>
          ))}
        </select>
      </div>

      {/* Video Upload */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-text-secondary">Vídeo da Aula</label>

        <div className="flex flex-col gap-4 md:flex-row">
          {/* Preview */}
          <div className="relative h-36 w-full flex-shrink-0 overflow-hidden rounded-lg border border-border bg-bg-tertiary md:w-64">
            {videoPreview || existingVideo ? (
              <>
                <video
                  src={videoPreview || existingVideo!}
                  className="h-full w-full object-cover"
                  controls
                />
                <button
                  type="button"
                  onClick={removeVideo}
                  className="absolute right-1 top-1 rounded-full bg-black/50 p-1 text-white transition-colors hover:bg-black/70"
                  aria-label="Remover vídeo"
                >
                  <X className="h-4 w-4" />
                </button>
              </>
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2">
                <FileVideo className="h-10 w-10 text-text-muted" />
                <span className="text-sm text-text-muted">Sem vídeo</span>
              </div>
            )}
          </div>

          {/* Upload */}
          <div className="flex-1">
            <label
              className={clsx(
                'flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-4 transition-colors',
                videoFile || existingVideo
                  ? 'border-border'
                  : 'border-primary/50 hover:bg-primary-light/50 hover:border-primary'
              )}
            >
              <Video className="mb-2 h-10 w-10 text-text-muted" />
              <span className="text-sm text-text-secondary">
                {videoFile || existingVideo ? 'Clique para alterar' : 'Clique ou arraste um vídeo'}
              </span>
              <p className="mt-1 text-xs text-text-muted">MP4, WebM, MOV • Máx. 500MB</p>
              <input
                type="file"
                accept="video/mp4,video/webm,video/quicktime"
                onChange={handleVideoChange}
                className="hidden"
                id="video-upload"
              />
            </label>

            {/* Progress Bar */}
            {uploadProgress > 0 && (
              <div className="mt-3 w-full">
                <div className="mb-1 flex justify-between text-xs text-text-muted">
                  <span>Enviando vídeo...</span>
                  <span>{Math.round(uploadProgress)}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-bg-tertiary">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {errors.form && (
        <div
          className="rounded-lg border border-error bg-error-light p-4 text-sm text-error"
          role="alert"
        >
          {errors.form}
        </div>
      )}

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" loading={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="h-5 w-5" />
              Salvando...
            </>
          ) : isEditing ? (
            'Atualizar Aula'
          ) : (
            'Criar Aula'
          )}
        </Button>
      </div>
    </form>
  );
};
