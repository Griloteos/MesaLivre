"use client";

import * as React from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-10 h-10 rounded-xl bg-surfaceElevated-light dark:bg-surfaceElevated-dark animate-pulse" />
    );
  }

  const isDark = theme === "dark";

  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Ativar Modo Claro" : "Ativar Modo Escuro"}
      className="btn-tactile relative flex items-center justify-center w-11 h-11 rounded-2xl bg-white dark:bg-[#1A1D27] border-2 border-[#E6E1D6] dark:border-[#292E3E] text-[#1C1917] dark:text-[#F8FAFC] hover:border-brand-coral transition-colors"
      title={isDark ? "Alternar para Modo Claro" : "Alternar para Modo Escuro"}
    >
      {isDark ? (
        <Sun className="w-5 h-5 text-amber-400 transition-transform hover:rotate-45" />
      ) : (
        <Moon className="w-5 h-5 text-indigo-600 transition-transform hover:-rotate-12" />
      )}
    </button>
  );
}
