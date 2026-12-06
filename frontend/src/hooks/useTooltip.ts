import { useCallback, useRef, useState } from 'react';
import type { ReactNode } from 'react';

// Hook para tooltip controlado
export const useTooltip = () => {
  const [visible, setVisible] = useState(false);
  const [content, setContent] = useState<ReactNode>(null);
  const [position, setPosition] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const show = useCallback((newContent: ReactNode, newPosition: { x: number; y: number }) => {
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
