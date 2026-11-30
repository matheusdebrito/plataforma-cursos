import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Loader2, X, Camera } from 'lucide-react';
import { useCourse, useCreateCourse, useUpdateCourse } from '../../hooks/useApi';
import type { CourseFormData } from '../../types';
import { Button, Input, Textarea } from '../ui';
import { clsx } from 'clsx';

export const CourseForm = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;
  const { data: course, isLoading: isLoadingCourse, isError: courseError } = useCourse(id ?? '');
  const initialized = useRef(false);
  const createCourse = useCreateCourse();
  const updateCourse = useUpdateCourse();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    isPublic: false,
  });
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);
  const [existingThumbnail, setExistingThumbnail] = useState<string | null>(null);
  const [removeExistingThumbnail, setRemoveExistingThumbnail] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  // Carrega dados do curso se estiver editando
  useEffect(() => {
    if (course && !initialized.current) {
      initialized.current = true;
      setFormData({
        title: course.title,
        description: course.description ?? '',
        isPublic: course.isPublic,
      });
      setExistingThumbnail(course.thumbnailUrl ?? null);
      setRemoveExistingThumbnail(false);
    }
  }, [course]);

  useEffect(
    () => () => {
      if (thumbnailPreview) URL.revokeObjectURL(thumbnailPreview);
    },
    [thumbnailPreview]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type, checked } = e.target as HTMLInputElement;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleThumbnailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setErrors((prev) => ({ ...prev, thumbnail: 'O arquivo deve ser uma imagem' }));
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        setErrors((prev) => ({ ...prev, thumbnail: 'A imagem deve ter no máximo 5MB' }));
        return;
      }
      setThumbnail(file);
      setThumbnailPreview(URL.createObjectURL(file));
      setRemoveExistingThumbnail(false);
      setErrors((prev) => ({ ...prev, thumbnail: '' }));
    }
  };

  const removeThumbnail = () => {
    setThumbnail(null);
    setThumbnailPreview(null);
    setExistingThumbnail(null);
    setRemoveExistingThumbnail(Boolean(course?.thumbnailUrl));
    setErrors((prev) => ({ ...prev, thumbnail: '' }));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.title.trim()) newErrors.title = 'Título é obrigatório';
    if (formData.title.length > 200) newErrors.title = 'Título deve ter no máximo 200 caracteres';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading || !validateForm()) return;

    setIsLoading(true);
    try {
      const payload: CourseFormData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        ...(!isEditing || course?.isOwner ? { isPublic: formData.isPublic } : {}),
        ...(thumbnail ? { thumbnail } : {}),
        ...(removeExistingThumbnail ? { removeThumbnail: true } : {}),
      };

      if (isEditing && id) {
        await updateCourse.mutateAsync({ id, data: payload });
      } else {
        await createCourse.mutateAsync(payload);
      }
      navigate('/');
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
        setErrors({ form: apiError.response?.data?.error || 'Erro ao salvar curso' });
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (isEditing && isLoadingCourse) {
    return (
      <div className="flex justify-center py-16">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (isEditing && (courseError || !course || (!course.isOwner && course.permission !== 'EDIT'))) {
    return (
      <p role="alert" className="text-error">
        Não foi possível abrir o curso para edição.
      </p>
    );
  }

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
        label="Título do Curso"
        name="title"
        type="text"
        value={formData.title}
        onChange={handleChange}
        placeholder="Ex: Introdução ao TypeScript"
        error={errors.title}
        maxLength={200}
        fullWidth
      />

      <Textarea
        label="Descrição"
        name="description"
        value={formData.description}
        onChange={handleChange}
        placeholder="Descreva o que os alunos vão aprender..."
        rows={4}
        fullWidth
      />

      {/* Thumbnail */}
      <div className="space-y-3">
        <label className="block text-sm font-medium text-text-secondary">Thumbnail do Curso</label>

        <div className="flex items-center gap-4">
          {/* Preview */}
          <div className="relative h-20 w-32 flex-shrink-0 overflow-hidden rounded-lg border border-border bg-bg-tertiary">
            {thumbnailPreview || existingThumbnail ? (
              <>
                <img
                  src={thumbnailPreview || existingThumbnail!}
                  alt="Preview da thumbnail"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={removeThumbnail}
                  className="absolute right-1 top-1 rounded-full bg-black/50 p-1 text-white transition-colors hover:bg-black/70"
                  aria-label="Remover thumbnail"
                >
                  <X className="h-4 w-4" />
                </button>
              </>
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <Camera className="h-8 w-8 text-text-muted" />
              </div>
            )}
          </div>

          {/* Upload */}
          <div className="flex-1">
            <label
              className={clsx(
                'flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-4 transition-colors',
                thumbnail || existingThumbnail
                  ? 'border-border'
                  : 'border-primary/50 hover:bg-primary-light/50 hover:border-primary'
              )}
            >
              <Camera className="mb-2 h-8 w-8 text-text-muted" />
              <span className="text-sm text-text-secondary">
                {thumbnail || existingThumbnail
                  ? 'Clique para alterar'
                  : 'Clique ou arraste uma imagem'}
              </span>
              <p className="mt-1 text-xs text-text-muted">
                PNG, JPG ou WebP • Máx. 5MB • Recomendado 1280x720
              </p>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleThumbnailChange}
                className="hidden"
                id="thumbnail-upload"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Public/Private */}
      <div className="flex items-center gap-3 rounded-lg bg-bg-secondary p-4">
        <input
          type="checkbox"
          name="isPublic"
          id="isPublic"
          checked={formData.isPublic}
          disabled={isEditing && !course?.isOwner}
          onChange={handleChange}
          className="h-5 w-5 rounded border-border text-primary focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-bg-primary"
        />
        <div>
          <label htmlFor="isPublic" className="font-medium text-text-primary">
            Curso Público
          </label>
          <p className="text-sm text-text-muted">
            Qualquer pessoa com o link pode visualizar este curso
          </p>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <Button type="button" variant="secondary" onClick={() => navigate(-1)}>
          Cancelar
        </Button>
        <Button type="submit" loading={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="h-5 w-5" />
              Salvando...
            </>
          ) : isEditing ? (
            'Atualizar Curso'
          ) : (
            'Criar Curso'
          )}
        </Button>
      </div>
    </form>
  );
};
