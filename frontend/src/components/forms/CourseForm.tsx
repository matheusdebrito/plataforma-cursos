import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Camera, Globe2, Loader2, Lock, X } from 'lucide-react';
import { useCourse, useCreateCourse, useUpdateCourse } from '../../hooks/useApi';
import type { CourseFormData } from '../../types';
import { AccessDenied, Input, Textarea } from '../ui';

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
        <Loader2 className="h-8 w-8 animate-spin" />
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
    <form onSubmit={handleSubmit} noValidate>
      {errors.form && (
        <p className="field-error mb-4" role="alert">
          {errors.form}
        </p>
      )}

      <div className="editor-layout">
        <div className="stack">
          <section className="card card-pad">
            <h3 style={{ marginBottom: 18 }}>Informações gerais</h3>

            <Input
              label="Título do curso"
              name="title"
              type="text"
              value={formData.title}
              onChange={handleChange}
              placeholder="Ex.: Fundamentos de programação"
              error={errors.title}
              maxLength={200}
            />

            <Textarea
              label="Descrição"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Descreva os objetivos e o conteúdo do curso"
              rows={5}
            />

            <div className="check" style={{ marginTop: 6 }}>
              {formData.isPublic ? <Globe2 className="icon" /> : <Lock className="icon" />}
              <span>
                {formData.isPublic
                  ? 'Curso público: qualquer pessoa com o link pode visualizar.'
                  : 'Curso privado: somente você e quem você compartilhar tem acesso.'}
              </span>
            </div>
          </section>
        </div>

        <div className="stack">
          <section className="card card-pad">
            <h3 style={{ marginBottom: 14 }}>Publicação</h3>
            <label className="check" htmlFor="isPublic" style={{ margin: '0 0 12px' }}>
              <input
                type="checkbox"
                name="isPublic"
                id="isPublic"
                checked={formData.isPublic}
                onChange={handleChange}
              />
              Tornar curso público
            </label>
            <p className="small">
              Revise as informações e o conteúdo antes de disponibilizar o curso.
            </p>
          </section>

          <section className="card card-pad">
            <h3 style={{ marginBottom: 14 }}>Capa do curso</h3>

            <div
              className="cert-art"
              style={{ position: 'relative', overflow: 'hidden', height: 145 }}
            >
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
                    className="icon-button absolute right-2 top-2"
                    aria-label="Remover capa"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <>
                  <Camera className="icon" />
                  <small>Prévia da capa</small>
                </>
              )}
            </div>

            <div className="field" style={{ marginTop: 12 }}>
              <label htmlFor="thumbnail-upload">Selecionar imagem</label>
              <input
                id="thumbnail-upload"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleThumbnailChange}
              />
            </div>

            {errors.thumbnail && (
              <p className="field-error" role="alert">
                {errors.thumbnail}
              </p>
            )}
            <small>PNG, JPG ou WebP · máx. 5MB · recomendado 16:9.</small>
          </section>
        </div>
      </div>

      <div className="editor-actions">
        <button type="button" className="btn secondary" onClick={() => navigate(-1)}>
          Cancelar
        </button>
        <button type="submit" className="btn primary" disabled={isLoading}>
          {isLoading ? 'Salvando...' : isEditing ? 'Salvar curso' : 'Criar curso'}
        </button>
      </div>
    </form>
  );
};
