import React from "react";
import { FiSun, FiMoon } from "react-icons/fi";
import { useTheme } from "../context/ThemeContext.jsx";

export default function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      aria-label="Toggle dark mode"
      className="relative flex h-10 w-10 items-center justify-center rounded-full border
        border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-800/70
        backdrop-blur transition-colors hover:bg-slate-100 dark:hover:bg-slate-700"
    >
      {theme === "dark" ? (
        <FiSun className="h-5 w-5 text-amber-400" />
      ) : (
        <FiMoon className="h-5 w-5 text-brand-600" />
      )}
    </button>
  );
}
