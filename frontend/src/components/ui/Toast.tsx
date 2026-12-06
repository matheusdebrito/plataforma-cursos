import { useState, useEffect, useCallback, createContext } from 'react';
import { createPortal } from 'react-dom';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'warning' | 'info';

interface Toast {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface ToastContextType {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => string;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | null>(null);
export { ToastContext };

export const ToastProvider = ({ children }: { children: React.ReactNode }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((toast: Omit<Toast, 'id'>) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { ...toast, id }]);
    return id;
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  );
};

const ToastContainer = ({
  toasts,
  onRemove,
}: {
  toasts: Toast[];
  onRemove: (id: string) => void;
}) => {
  if (toasts.length === 0) return null;

  return createPortal(
    <div className="toast-app">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={onRemove} />
      ))}
    </div>,
    document.body
  );
};

const iconColors: Record<ToastType, string> = {
  success: 'text-[#34d399]',
  error: 'text-[#f87171]',
  warning: 'text-[#fbbf24]',
  info: 'text-white/80',
};

const icons = {
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertTriangle,
  info: Info,
};

const ToastItem = ({ toast, onRemove }: { toast: Toast; onRemove: (id: string) => void }) => {
  const [visible, setVisible] = useState(true);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setExiting(true);
      setTimeout(() => {
        setVisible(false);
        onRemove(toast.id);
      }, 200);
    }, toast.duration ?? 5000);

    return () => clearTimeout(timer);
  }, [toast, onRemove]);

  if (!visible) return null;

  const Icon = icons[toast.type];

  return (
    <div
      className={`toast-item transition-all duration-200 ${exiting ? 'translate-x-full opacity-0' : ''}`}
      role="alert"
    >
      <Icon className={`mt-0.5 h-5 w-5 flex-shrink-0 ${iconColors[toast.type]}`} />
      <div className="min-w-0 flex-1">
        <p className="toast-title">{toast.title}</p>
        {toast.message && <p className="toast-msg mt-0.5">{toast.message}</p>}
      </div>
      <div className="flex items-center gap-2">
        {toast.action && (
          <button
            type="button"
            onClick={() => {
              toast.action?.onClick();
              onRemove(toast.id);
            }}
            className="text-xs font-semibold text-white/90 underline"
          >
            {toast.action.label}
          </button>
        )}
        <button
          type="button"
          onClick={() => onRemove(toast.id)}
          className="rounded p-1 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          aria-label="Fechar notificação"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
