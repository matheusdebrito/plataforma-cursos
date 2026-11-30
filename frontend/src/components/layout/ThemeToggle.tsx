import { useTheme } from '../../hooks/useTheme';
import { Sun, Moon } from 'lucide-react';
import { clsx } from 'clsx';

export const ThemeToggle = () => {
  const { resolvedTheme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className={clsx(
        'rounded-lg p-2 transition-all duration-fast',
        'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-bg-primary',
        'bg-bg-secondary text-text-primary hover:bg-bg-tertiary'
      )}
      aria-label={
        resolvedTheme === 'dark' ? 'Alternar para modo claro' : 'Alternar para modo escuro'
      }
      title={resolvedTheme === 'dark' ? 'Modo claro' : 'Modo escuro'}
    >
      {resolvedTheme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </button>
  );
};

// Versão com dropdown para mais opções
export const ThemeSelector = () => {
  const { theme, resolvedTheme, setTheme } = useTheme();

  return (
    <div className="relative">
      <button
        onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
        className="flex items-center gap-2 rounded-lg border border-border bg-bg-secondary px-3 py-2 text-text-primary transition-colors hover:bg-bg-tertiary"
      >
        {resolvedTheme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        <span className="text-sm font-medium capitalize">{resolvedTheme}</span>
      </button>
    </div>
  );
};
