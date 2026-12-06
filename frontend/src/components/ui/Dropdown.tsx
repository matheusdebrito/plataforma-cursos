import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { clsx } from 'clsx';

interface DropdownItem {
  label: string;
  value: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  danger?: boolean;
  divider?: boolean;
}

interface DropdownProps {
  trigger: React.ReactNode;
  items: DropdownItem[];
  onSelect: (value: string) => void;
  disabled?: boolean;
  align?: 'left' | 'right';
  width?: number;
}

export const Dropdown = ({
  trigger,
  items,
  onSelect,
  disabled,
  align = 'right',
  width,
}: DropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
    }

    if ((e.key === 'Enter' || e.key === ' ') && e.target === e.currentTarget) {
      e.preventDefault();
      setIsOpen((open) => !open);
    }
  };

  const handleItemClick = (value: string) => {
    onSelect(value);
    setIsOpen(false);
  };

  return (
    <div ref={dropdownRef} className="relative inline-block" onKeyDown={handleKeyDown}>
      <div
        role="button"
        tabIndex={disabled ? -1 : 0}
        className={clsx(
          'inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-border-focus',
          disabled && 'cursor-not-allowed opacity-50'
        )}
        onClick={() => !disabled && setIsOpen((open) => !open)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-disabled={disabled}
      >
        {trigger}
      </div>

      {isOpen && (
        <div
          className={clsx(
            'absolute top-full mt-1 min-w-[200px] rounded-lg border border-border bg-bg-secondary shadow-lg',
            'animate-fade-in z-[var(--z-dropdown)] py-1',
            align === 'right' ? 'right-0' : 'left-0'
          )}
          style={width ? { width } : undefined}
          role="listbox"
          aria-label="Opções"
        >
          {items.map((item, index) => {
            if (item.divider) {
              return (
                <div
                  key={`divider-${index}`}
                  className="my-1 border-t border-border"
                  role="separator"
                />
              );
            }
            return (
              <button
                key={item.value}
                type="button"
                disabled={item.disabled}
                onClick={() => !item.disabled && handleItemClick(item.value)}
                className={clsx(
                  'flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm',
                  'rounded-none focus:bg-bg-primary focus:outline-none',
                  'transition-colors duration-fast',
                  item.danger
                    ? 'text-error hover:bg-error-light'
                    : 'text-text-primary hover:bg-bg-primary',
                  item.disabled && 'cursor-not-allowed opacity-50'
                )}
                role="option"
                aria-selected={false}
                aria-disabled={item.disabled}
              >
                {item.icon && <span className="h-4 w-4 flex-shrink-0">{item.icon}</span>}
                <span className="flex-1 truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

// Dropdown com seleção (como Select)
interface SelectDropdownProps {
  value: string;
  onChange: (value: string) => void;
  items: { value: string; label: string; icon?: React.ReactNode }[];
  placeholder?: string;
  disabled?: boolean;
  label?: string;
  error?: string;
  helperText?: string;
  fullWidth?: boolean;
}

export const SelectDropdown = ({
  value,
  onChange,
  items,
  placeholder,
  disabled,
  label,
  error,
  helperText,
  fullWidth = true,
}: SelectDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        if (triggerRef.current && !triggerRef.current.contains(e.target as Node)) {
          setIsOpen(false);
        }
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedItem = items.find((item) => item.value === value);

  const triggerContent = (
    <span className="flex w-full items-center justify-between">
      <span className={clsx('truncate', value ? 'text-text-primary' : 'text-text-muted')}>
        {selectedItem?.label || placeholder || 'Selecione...'}
      </span>
      <ChevronDown
        className={clsx(
          'ml-2 h-4 w-4 flex-shrink-0 text-text-muted transition-transform',
          isOpen && 'rotate-180'
        )}
      />
    </span>
  );

  if (!isOpen) {
    return (
      <div className={clsx('relative', fullWidth && 'w-full')}>
        {label && (
          <label className="mb-1.5 block text-sm font-medium text-text-secondary">{label}</label>
        )}
        <button
          ref={triggerRef}
          type="button"
          disabled={disabled}
          className={clsx(
            'w-full rounded-md border bg-bg-secondary px-3 py-2.5',
            'focus:border-transparent focus:outline-none focus:ring-2 focus:ring-border-focus',
            'transition-all duration-fast',
            'disabled:cursor-not-allowed disabled:opacity-50',
            error ? 'border-error focus:ring-error-light' : 'border-border'
          )}
          onClick={() => !disabled && setIsOpen(true)}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
        >
          {triggerContent}
        </button>
        {error && <p className="mt-1.5 text-sm text-error">{error}</p>}
        {helperText && !error && <p className="mt-1.5 text-sm text-text-muted">{helperText}</p>}
      </div>
    );
  }

  return (
    <div className={clsx('relative', fullWidth && 'w-full')}>
      {label && (
        <label className="mb-1.5 block text-sm font-medium text-text-secondary">{label}</label>
      )}
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        className={clsx(
          'w-full rounded-md border bg-bg-secondary px-3 py-2.5',
          'focus:border-transparent focus:outline-none focus:ring-2 focus:ring-border-focus',
          'transition-all duration-fast',
          'disabled:cursor-not-allowed disabled:opacity-50',
          error ? 'border-error focus:ring-error-light' : 'border-border'
        )}
        onClick={() => !disabled && setIsOpen(false)}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
      >
        {triggerContent}
      </button>

      <div
        ref={dropdownRef}
        className="animate-fade-in absolute left-0 right-0 top-full z-[var(--z-dropdown)] mt-1 max-h-60 overflow-auto rounded-md border border-border bg-bg-secondary p-1 shadow-lg"
        role="listbox"
      >
        {items.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => {
              onChange(item.value);
              setIsOpen(false);
            }}
            className={clsx(
              'flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm',
              'rounded-none focus:bg-bg-secondary focus:outline-none',
              'transition-colors duration-fast',
              value === item.value
                ? 'bg-primary-light text-text-primary'
                : 'text-text-primary hover:bg-bg-primary'
            )}
            role="option"
            aria-selected={value === item.value}
          >
            {item.icon && <span className="h-4 w-4 flex-shrink-0">{item.icon}</span>}
            <span className="flex-1 truncate">{item.label}</span>
            {value === item.value && <Check className="h-4 w-4 text-primary" />}
          </button>
        ))}
      </div>
      {error && <p className="mt-1.5 text-sm text-error">{error}</p>}
      {helperText && !error && <p className="mt-1.5 text-sm text-text-muted">{helperText}</p>}
    </div>
  );
};
