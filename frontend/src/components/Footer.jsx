import React from "react";
import { FiActivity } from "react-icons/fi";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 px-6 py-10">
      <div className="mx-auto max-w-6xl flex flex-col md:flex-row items-center
        justify-between gap-4 text-sm text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2 font-bold text-slate-700 dark:text-slate-200">
          <FiActivity className="h-4 w-4 text-brand-600" />
          ScriptSense
        </div>
        <p className="text-center max-w-xl">
          ScriptSense is an educational tool and does not provide medical advice, diagnosis,
          or treatment. Always consult a qualified physician about your health.
        </p>
        <p>&copy; {new Date().getFullYear()} ScriptSense</p>
      </div>
    </footer>
  );
}
