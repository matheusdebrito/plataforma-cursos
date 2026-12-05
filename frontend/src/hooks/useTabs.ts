import { useState } from 'react';
import type { Tab } from '../components/ui/Tabs';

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
