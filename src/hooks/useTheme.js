import { useEffect } from 'react';
import { useSelector } from 'react-redux';

export function useTheme() {
  const activeTheme = useSelector((state) => state.theme.activeTheme);

  useEffect(() => {
    const root = window.document.body;
    // Remove all theme attributes first if needed, or just set data-theme
    root.setAttribute('data-theme', activeTheme);
  }, [activeTheme]);

  return activeTheme;
}
