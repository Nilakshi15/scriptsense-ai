import React from "react";
import { motion } from "framer-motion";
import { FiLoader } from "react-icons/fi";

/**
 * A reusable loading indicator. Pass `label` to show a stage-specific
 * message (e.g. "Extracting text...", "Analyzing with AI...").
 */
export default function LoadingSpinner({ label = "Loading...", size = "md" }) {
  const dims = size === "lg" ? "h-10 w-10" : "h-5 w-5";

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-10">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
      >
        <FiLoader className={`${dims} text-brand-600 dark:text-brand-400`} />
      </motion.div>
      <p className="text-sm font-medium text-slate-600 dark:text-slate-300 animate-pulseGlow">
        {label}
      </p>
    </div>
  );
}
