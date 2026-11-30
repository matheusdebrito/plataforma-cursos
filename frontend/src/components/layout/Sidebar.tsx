import { useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Library, FolderOpen, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Avatar } from '../ui/Avatar';
import { Brand } from './Brand';
import { clsx } from 'clsx';

const groups = [
  {
    label: 'Estudos',
    items: [
      { path: '/', label: 'Início', icon: Home },
      { path: '/courses', label: 'Meus cursos', icon: Library },
    ],
  },
  {
    label: 'Gerenciamento',
    items: [{ path: '/manage/courses', label: 'Gerenciar cursos', icon: FolderOpen }],
  },
];

function Navigation({ onClose, mobile = false }: { onClose: () => void; mobile?: boolean }) {
  const { user } = useAuth();
  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-border px-4">
        <Brand />
        {mobile && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-text-muted hover:bg-bg-tertiary"
            aria-label="Fechar menu"
          >
            <X size={22} />
          </button>
        )}
      </div>
      <nav aria-label="Navegação principal" className="flex-1 space-y-6 overflow-y-auto px-3 py-6">
        {groups.map((group) => (
          <div key={group.label} className="space-y-1">
            <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-text-muted">
              {group.label}
            </p>
            {group.items.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === '/'}
                onClick={onClose}
                className={({ isActive }) =>
                  clsx(
                    'flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium',
                    isActive
                      ? 'bg-primary-light text-primary'
                      : 'text-text-secondary hover:bg-bg-tertiary hover:text-text-primary'
                  )
                }
              >
                <item.icon size={19} aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <div className="flex items-center gap-3 border-t border-border p-4">
        <Avatar name={user?.name || user?.login} src={user?.avatarUrl || undefined} size="md" />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-text-primary">
            {user?.name || user?.login}
          </p>
          <p className="truncate text-xs text-text-muted">Biblioteca pessoal</p>
        </div>
      </div>
    </div>
  );
}

export function Sidebar({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
  }, [isOpen]);
  return (
    <>
      <aside className="sticky top-0 hidden h-screen w-[248px] shrink-0 border-r border-border bg-bg-sidebar lg:block">
        <Navigation onClose={onClose} />
      </aside>
      <dialog
        ref={dialogRef}
        id="mobile-navigation"
        aria-label="Menu de navegação"
        onCancel={onClose}
        onClose={onClose}
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
        className="fixed inset-y-0 left-0 right-auto m-0 h-[100dvh] max-h-none w-[min(88vw,280px)] max-w-none border-0 bg-bg-sidebar p-0 text-text-primary shadow-xl"
      >
        <Navigation onClose={onClose} mobile />
      </dialog>
    </>
  );
}
