import React, { useState, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { clsx } from 'clsx';

type TooltipPosition = 'top' | 'bottom' | 'left' | 'right';

interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactElement;
  position?: TooltipPosition;
  delay?: number;
  className?: string;
}

export const Tooltip = ({
  content,
  children,
  position = 'top',
  delay = 200,
  className,
}: TooltipProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const childRef = useRef<HTMLElement>(null);

  const showTooltip = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setIsVisible(true);
      setIsExiting(false);
    }, delay);
  };

  const hideTooltip = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setIsExiting(true);
      setTimeout(() => {
        setIsVisible(false);
        setIsExiting(false);
      }, 150);
    }, delay);
  };

  // Clona o child e adiciona event listeners
  const childWithListeners = React.cloneElement(children, {
    ref: childRef,
    onMouseEnter: showTooltip,
    onMouseLeave: hideTooltip,
    onFocus: showTooltip,
    onBlur: hideTooltip,
  });

  // Posicionamento
  const positionStyles = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  };

  const arrowStyles = {
    top: 'top-full left-1/2 -translate-x-1/2 border-t-transparent border-l-transparent border-r-transparent',
    bottom:
      'bottom-full left-1/2 -translate-x-1/2 border-b-transparent border-l-transparent border-r-transparent',
    left: 'left-full top-1/2 -translate-y-1/2 border-l-transparent border-t-transparent border-b-transparent',
    right:
      'right-full top-1/2 -translate-y-1/2 border-r-transparent border-t-transparent border-b-transparent',
  };

  if (!isVisible && !isExiting) {
    return <>{childWithListeners}</>;
  }

  const tooltip = (
    <div
      className={clsx(
        'pointer-events-none fixed z-[var(--z-tooltip)]',
        'transition-opacity duration-150 ease-out',
        isExiting && 'opacity-0',
        positionStyles[position]
      )}
      role="tooltip"
      aria-hidden={!isVisible}
    >
      <div
        className={clsx(
          'rounded-lg bg-gray-900 px-3 py-1.5 text-sm font-medium text-white shadow-lg',
          'max-w-xs whitespace-nowrap text-balance',
          className
        )}
      >
        {content}
      </div>
      <div className={clsx('absolute h-0 w-0 border-4 border-solid', arrowStyles[position])} />
    </div>
  );

  return (
    <>
      {childWithListeners}
      {createPortal(tooltip, document.body)}
    </>
  );
};

// Hook para tooltip controlado
export const useTooltip = () => {
  const [visible, setVisible] = useState(false);
  const [content, setContent] = useState<React.ReactNode>(null);
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback((newContent: React.ReactNode, newPosition: { x: number; y: number }) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setContent(newContent);
      setPosition(newPosition);
      setVisible(true);
    }, 200);
  }, []);

  const hide = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setVisible(false);
  }, []);

  return { visible, content, position, show, hide };
};

// Tooltip para ícones de ajuda
interface HelpTooltipProps {
  content: React.ReactNode;
  className?: string;
}

export const HelpTooltip = ({ content, className }: HelpTooltipProps) => (
  <Tooltip content={content} position="top" delay={300}>
    <span
      className={clsx(
        'inline-flex h-5 w-5 items-center justify-center text-text-muted',
        'rounded-full hover:bg-primary-light hover:text-primary',
        'cursor-help transition-colors duration-fast',
        className
      )}
      aria-label="Ajuda"
    >
      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    </span>
  </Tooltip>
);
