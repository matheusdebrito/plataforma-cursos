import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Loader2, X, Camera, Globe2, Lock } from 'lucide-react';
import { useCourse, useCreateCourse, useUpdateCourse } from '../../hooks/useApi';
import type { CourseFormData } from '../../types';
import { Button, Card, Input, Textarea, AccessDenied } from '../ui';

export const CourseForm = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;
  const { data: course, isLoading: isLoadingCourse } = useCourse(id ?? '');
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
    if (course) {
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
    if (!validateForm()) return;

    setIsLoading(true);
    try {
      const payload: CourseFormData = {
        title: formData.title.trim(),
        description: formData.description.trim(),
        isPublic: formData.isPublic,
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

  const canEdit = !isEditing || Boolean(course?.isOwner || course?.permission === 'EDIT');

  if (isEditing && course && !canEdit) {
    return (
      <AccessDenied
        title="Sem permissão para editar"
        message="Seu acesso a este curso é somente de visualização."
        backTo={`/courses/${id}`}
        backLabel="Voltar ao curso"
      />
    );
  }

  const previewUrl = thumbnailPreview || existingThumbnail;

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {errors.form && (
        <div
          className="border-error/30 rounded-md border bg-error-light p-4 text-sm text-error-text"
          role="alert"
        >
          {errors.form}
        </div>
      )}

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,1fr)]">
        <Card padding="none">
          <div className="border-b border-border px-5 py-4">
            <h2 className="text-lg font-bold text-text-primary">Informações gerais</h2>
            <p className="mt-0.5 text-xs text-text-muted">
              Dados que aparecem para quem acessa o curso.
            </p>
          </div>
          <div className="space-y-4 p-5">
            <Input
              label="Título do curso"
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
              rows={5}
              fullWidth
            />
          </div>
        </Card>

        <div className="space-y-5">
          <Card padding="none">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-lg font-bold text-text-primary">Publicação</h2>
            </div>
            <div className="p-5">
              <label
                htmlFor="isPublic"
                className="flex cursor-pointer items-start gap-3 rounded-md border border-border p-4 transition-colors hover:bg-bg-primary"
              >
                <input
                  type="checkbox"
                  name="isPublic"
                  id="isPublic"
                  checked={formData.isPublic}
                  onChange={handleChange}
                  className="mt-0.5 h-4 w-4 flex-none rounded border-border text-primary accent-primary focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-bg-secondary"
                />
                <span>
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-text-primary">
                    {formData.isPublic ? (
                      <Globe2 className="h-4 w-4" />
                    ) : (
                      <Lock className="h-4 w-4" />
                    )}
                    Curso público
                  </span>
                  <span className="mt-1 block text-xs leading-relaxed text-text-muted">
                    {formData.isPublic
                      ? 'Qualquer pessoa com o link pode visualizar este curso.'
                      : 'Somente você e as pessoas com quem compartilhar terão acesso.'}
                  </span>
                </span>
              </label>
            </div>
          </Card>

          <Card padding="none">
            <div className="border-b border-border px-5 py-4">
              <h2 className="text-lg font-bold text-text-primary">Capa do curso</h2>
            </div>
            <div className="space-y-3 p-5">
              <div className="relative aspect-[16/9] overflow-hidden rounded-lg border border-border bg-bg-tertiary">
                {previewUrl ? (
                  <>
                    <img
                      src={previewUrl}
                      alt="Prévia da capa do curso"
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={removeThumbnail}
                      className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-black/60 text-white transition-colors hover:bg-black/80"
                      aria-label="Remover capa"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-1.5 text-text-muted">
                    <Camera className="h-8 w-8" />
                    <span className="text-xs">Sem capa</span>
                  </div>
                )}
              </div>

              <label
                htmlFor="thumbnail-upload"
                className="hover:border-text-muted/50 flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border px-4 py-4 text-center transition-colors hover:bg-bg-primary"
              >
                <Camera className="mb-1.5 h-6 w-6 text-text-muted" />
                <span className="text-sm font-semibold text-text-secondary">
                  {previewUrl ? 'Clique para alterar' : 'Clique para enviar uma imagem'}
                </span>
                <span className="mt-0.5 text-[11px] text-text-muted">
                  PNG, JPG ou WebP · máx. 5MB · 16:9
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleThumbnailChange}
                  className="hidden"
                  id="thumbnail-upload"
                />
              </label>

              {errors.thumbnail && (
                <p className="text-sm text-error" role="alert">
                  {errors.thumbnail}
                </p>
              )}
            </div>
          </Card>
        </div>
      </div>

      <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-5">
        <Button type="button" variant="secondary" onClick={() => navigate(-1)}>
          Cancelar
        </Button>
        <Button type="submit" loading={isLoading}>
          {isEditing ? 'Salvar alterações' : 'Criar curso'}
        </Button>
      </div>
    </form>
  );
};
