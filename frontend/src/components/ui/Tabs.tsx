import { useState, useRef } from 'react';
import { clsx } from 'clsx';

interface Tab {
  value: string;
  label: string;
  icon?: React.ReactNode;
  disabled?: boolean;
  badge?: string | number;
}

interface TabsProps {
  tabs: Tab[];
  value: string;
  onChange: (value: string) => void;
  variant?: 'line' | 'enclosed' | 'soft';
  fullWidth?: boolean;
  className?: string;
}

export const Tabs = ({
  tabs,
  value,
  onChange,
  variant = 'line',
  fullWidth = false,
  className,
}: TabsProps) => {
  const tabsRef = useRef<HTMLDivElement>(null);
  const [, setFocusedIndex] = useState(tabs.findIndex((t) => t.value === value));

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    const enabledIndices = tabs.map((t, i) => (!t.disabled ? i : -1)).filter((i) => i !== -1);

    const currentEnabledIndex = enabledIndices.indexOf(index);

    let nextIndex = index;

    switch (e.key) {
      case 'ArrowRight':
        e.preventDefault();
        nextIndex = enabledIndices[(currentEnabledIndex + 1) % enabledIndices.length];
        break;
      case 'ArrowLeft':
        e.preventDefault();
        nextIndex =
          enabledIndices[(currentEnabledIndex - 1 + enabledIndices.length) % enabledIndices.length];
        break;
      case 'Home':
        e.preventDefault();
        nextIndex = enabledIndices[0];
        break;
      case 'End':
        e.preventDefault();
        nextIndex = enabledIndices[enabledIndices.length - 1];
        break;
      default:
        return;
    }

    const nextTab = tabs[nextIndex] as Tab;
    if (nextTab) {
      onChange(nextTab.value);
      const tabElement = tabsRef.current?.querySelectorAll('[role="tab"]')?.[
        enabledIndices.indexOf(nextIndex)
      ] as HTMLElement | undefined;
      if (tabElement && typeof tabElement.focus === 'function') tabElement.focus();
    }
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const variantStyles = {
    line: `
      border-b border-border
      tab: relative px-4 py-3 text-sm font-medium text-text-muted
      tab-active: text-primary border-b-2 border-primary
      tab-hover: text-text-secondary
    `,
    enclosed: `
      bg-bg-tertiary p-1 rounded-lg
      tab: px-4 py-2 text-sm font-medium text-text-muted rounded-md
      tab-active: bg-bg-primary text-text-primary shadow-sm
      tab-hover: bg-bg-secondary
    `,
    soft: `
      tab: px-4 py-2 text-sm font-medium text-text-muted rounded-lg
      tab-active: bg-primary text-primary-text shadow-sm
      tab-hover: bg-bg-secondary
    `,
  };


  return (
    <div
      ref={tabsRef}
      role="tablist"
      aria-orientation="horizontal"
      className={clsx(
        'flex gap-1',
        fullWidth && 'w-full',
        variant === 'enclosed' && 'p-1',
        className
      )}
    >
      {tabs.map((tab, index) => (
        <button
          key={tab.value}
          role="tab"
          id={`tab-${tab.value}`}
          aria-selected={value === tab.value}
          aria-controls={`panel-${tab.value}`}
          aria-disabled={tab.disabled}
          disabled={tab.disabled}
          onClick={() => !tab.disabled && onChange(tab.value)}
          onKeyDown={(e) => handleKeyDown(e, index)}
          onFocus={() => setFocusedIndex(index)}
          className={clsx(
            'flex items-center gap-2 rounded-md font-medium transition-all duration-fast',
            'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
            'disabled:cursor-not-allowed disabled:opacity-50',
            fullWidth && 'flex-1 justify-center',
            value === tab.value ? 'tab-active' : 'tab',
            !tab.disabled && 'tab-hover',
            tab.icon && 'gap-2'
          )}
          style={fullWidth ? { flex: 1 } : undefined}
        >
          {tab.icon && <span className="h-4 w-4 flex-shrink-0">{tab.icon}</span>}
          <span className="truncate">{tab.label}</span>
          {tab.badge !== undefined && (
            <span
              className={clsx(
                'rounded-full px-1.5 py-0.5 text-xs font-medium',
                value === tab.value
                  ? 'bg-primary-light text-primary-text'
                  : 'bg-bg-tertiary text-text-muted'
              )}
            >
              {tab.badge}
            </span>
          )}
        </button>
      ))}
      {/* Indicador animado para variant line */}
      {variant === 'line' && (
        <div
          className="absolute bottom-0 h-0.5 bg-primary transition-all duration-200 ease-out"
          style={{
            width: tabsRef.current
              ? `${tabsRef.current.querySelector('[aria-selected="true"]')?.getBoundingClientRect().width ?? 0}px`
              : '0px',
            transform: tabsRef.current
              ? `translateX(${(tabsRef.current.querySelector('[aria-selected="true"]') as HTMLElement)?.getBoundingClientRect().left - tabsRef.current.getBoundingClientRect().left}px)`
              : ('translateX(0px)' as any),
          }}
        />
      )}
    </div>
  );
};

// Tab Panel
interface TabPanelProps {
  value: string;
  selected: string;
  children: React.ReactNode;
  className?: string;
}

export const TabPanel = ({ value, selected, children, className }: TabPanelProps) => {
  if (value !== selected) return null;

  return (
    <div
      role="tabpanel"
      id={`panel-${value}`}
      aria-labelledby={`tab-${value}`}
      className={clsx('animate-fade-in', className)}
    >
      {children}
    </div>
  );
};

// Hook para tabs controlados
export const useTabs = (initialValue: string, tabs: Tab[]) => {
  const [value, setValue] = useState(initialValue);

  const handleChange = (newValue: string) => {
    const tab = tabs.find((t) => t.value === newValue);
    if (tab && !tab.disabled) {
      setValue(newValue);
    }
  };

  return { value, onChange: handleChange };
};
