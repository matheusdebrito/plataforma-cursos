import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Loader2, UserPlus, X, Search, Users } from 'lucide-react';
import {
  useShareCourse,
  useCourseShares,
  useSearchUsers,
  useUnshareCourse,
} from '../../hooks/useApi';
import { Button, Input } from '../ui';
import { clsx } from 'clsx';

interface ShareUser {
  id: string;
  login: string;
  name?: string;
  avatarUrl?: string;
}

export const ShareCourseForm = () => {
  const { id } = useParams<{ id: string }>();
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const shareCourse = useShareCourse();
  const unshareCourse = useUnshareCourse();
  const { data: sharesData = [], isLoading: isLoadingShares } = useCourseShares(id || '');
  const { data: searchResults, isLoading: isSearching } = useSearchUsers(debouncedQuery);
  const [shares, setShares] = useState<
    Array<{
      userId: string;
      user: ShareUser;
      permission: 'VIEW' | 'EDIT';
    }>
  >([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPermission, setSelectedPermission] = useState<'VIEW' | 'EDIT'>('VIEW');
  const [error, setError] = useState('');
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setShares(
      sharesData.map((share) => ({
        userId: share.userId,
        user: share.user,
        permission: share.permission,
      }))
    );
  }, [sharesData]);

  // Debounce search
  useEffect(() => {
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    searchTimeoutRef.current = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);
    return () => {
      if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    };
  }, [searchQuery]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
  };

  const handleShare = async () => {
    if (!debouncedQuery.trim() || !id) return;

    const user = searchResults?.find(
      (u) => u.login === debouncedQuery.trim() || u.id === debouncedQuery.trim()
    );
    if (!user) {
      setError('Usuário não encontrado');
      return;
    }

    // Verifica se já está compartilhado
    if (shares.some((s) => s.userId === user.id)) {
      setError('Este usuário já tem acesso ao curso');
      return;
    }

    setError('');
    setIsLoading(true);
    try {
      await shareCourse.mutateAsync({ id, userId: user.id, permission: selectedPermission });
      setShares((prev) => [
        ...prev,
        {
          userId: user.id,
          user: {
            id: user.id,
            login: user.login,
            name: user.name,
            avatarUrl: user.avatarUrl,
          },
          permission: selectedPermission,
        },
      ]);
      setSearchQuery('');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Erro ao compartilhar');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUnshare = async (userId: string) => {
    if (!id) return;
    try {
      await unshareCourse.mutateAsync({ id, userId });
      setShares((prev) => prev.filter((s) => s.userId !== userId));
    } catch (err) {
      console.error('Erro ao remover compartilhamento:', err);
    }
  };

  const handlePermissionChange = async (userId: string, permission: 'VIEW' | 'EDIT') => {
    if (!id) return;
    const previous = shares.find((share) => share.userId === userId)?.permission;
    setShares((prev) => prev.map((s) => (s.userId === userId ? { ...s, permission } : s)));
    try {
      await shareCourse.mutateAsync({ id, userId, permission });
    } catch (caught: unknown) {
      if (previous) {
        setShares((prev) =>
          prev.map((s) => (s.userId === userId ? { ...s, permission: previous } : s))
        );
      }
      const failure = caught as { response?: { data?: { error?: string } } };
      setError(failure.response?.data?.error ?? 'Erro ao atualizar permissão');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-text-primary">Compartilhar Curso</h2>
          <p className="text-sm text-text-muted">Gerencie quem tem acesso a este curso</p>
        </div>
      </div>

      {/* Add Share */}
      <div className="space-y-4 rounded-xl bg-bg-secondary p-6">
        <h3 className="font-medium text-text-primary">Adicionar Usuário</h3>

        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-text-muted" />
            <Input
              placeholder="Buscar usuário por login ou nome..."
              value={searchQuery}
              onChange={handleSearch}
              fullWidth
            />
            {isSearching && (
              <Loader2 className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 animate-spin text-primary" />
            )}
          </div>

          <select
            value={selectedPermission}
            onChange={(e) => setSelectedPermission(e.target.value as 'VIEW' | 'EDIT')}
            className="rounded-lg border border-border bg-bg-primary px-4 py-2.5 text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="VIEW">Visualizar</option>
            <option value="EDIT">Editar</option>
          </select>

          <Button
            onClick={handleShare}
            loading={isLoading}
            disabled={!debouncedQuery.trim() || isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="h-5 w-5" />
                Compartilhando...
              </>
            ) : (
              <>
                <UserPlus className="h-5 w-5" />
                Compartilhar
              </>
            )}
          </Button>
        </div>

        {error && (
          <p className="flex items-center gap-1 text-sm text-error">
            <X className="h-4 w-4" />
            {error}
          </p>
        )}
      </div>

      {/* Current Shares */}
      <div>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-medium text-text-primary">Usuários com Acesso ({shares.length})</h3>
        </div>

        {isLoadingShares ? (
          <div className="flex justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : shares.length === 0 ? (
          <div className="py-8 text-center text-text-muted">
            <Users className="mx-auto mb-3 h-12 w-12 text-border" />
            <p className="text-sm">Nenhum usuário compartilhado ainda</p>
            <p className="text-xs">Adicione usuários acima para dar acesso ao curso</p>
          </div>
        ) : (
          <div className="space-y-2">
            {shares.map((share) => (
              <div
                key={share.userId}
                className="flex items-center justify-between rounded-lg border border-border bg-bg-secondary p-4"
              >
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <span
                      className={clsx(
                        'flex h-10 w-10 items-center justify-center rounded-full text-base font-medium',
                        share.user.avatarUrl ? '' : 'bg-bg-tertiary text-text-muted'
                      )}
                      style={
                        share.user.avatarUrl
                          ? { backgroundImage: `url(${share.user.avatarUrl})` }
                          : {}
                      }
                    >
                      {!share.user.avatarUrl && share.user.name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <p className="font-medium text-text-primary">
                      {share.user.name || share.user.login}
                    </p>
                    <p className="text-xs text-text-muted">@{share.user.login}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <select
                    value={share.permission}
                    onChange={(e) =>
                      handlePermissionChange(share.userId, e.target.value as 'VIEW' | 'EDIT')
                    }
                    className="rounded-lg border border-border bg-bg-primary px-3 py-1.5 text-sm text-text-primary focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="VIEW">Visualizar</option>
                    <option value="EDIT">Editar</option>
                  </select>

                  <button
                    onClick={() => handleUnshare(share.userId)}
                    className="rounded-lg p-2 text-text-muted transition-colors hover:bg-error-light hover:text-error"
                    aria-label="Remover acesso"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
