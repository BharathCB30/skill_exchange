import { create } from 'zustand';

const useThemeStore = create((set) => ({
  theme: localStorage.getItem('skillexchange-theme') || 
    (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
  
  setTheme: (theme) => {
    localStorage.setItem('skillexchange-theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    set({ theme });
  },
  
  toggleTheme: () => {
    set((state) => {
      const newTheme = state.theme === 'light' ? 'dark' : 'light';
      localStorage.setItem('skillexchange-theme', newTheme);
      document.documentElement.setAttribute('data-theme', newTheme);
      return { theme: newTheme };
    });
  },
  
  initTheme: () => {
    set((state) => {
      document.documentElement.setAttribute('data-theme', state.theme);
      return state;
    });
  },
}));

export default useThemeStore;
