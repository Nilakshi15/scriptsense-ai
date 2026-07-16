import React from "react";
import { motion } from "framer-motion";
import { FiFileText, FiTrendingUp, FiDownload, FiShield } from "react-icons/fi";
import { LEGEND_ITEMS } from "./entityColors.js";

export default function SummaryCard({ report, onDownload, downloading }) {
  if (!report) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 space-y-5"
    >
      <div className="flex items-center gap-2">
        <FiFileText className="h-5 w-5 text-brand-600 dark:text-brand-400" />
        <h3 className="font-bold text-lg">Overall Summary</h3>
      </div>
      <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {report.ai_summary || "No summary generated yet."}
      </p>

      {report.ai_recommendation && (
        <div className="flex items-start gap-2 rounded-xl bg-brand-50 dark:bg-brand-900/20 p-4">
          <FiTrendingUp className="h-4 w-4 shrink-0 mt-0.5 text-brand-600 dark:text-brand-400" />
          <p className="text-sm text-brand-800 dark:text-brand-300">{report.ai_recommendation}</p>
        </div>
      )}

      <div>
        <p className="text-xs font-bold uppercase tracking-wide text-slate-500 mb-2">
          Color Legend
        </p>
        <div className="flex flex-wrap gap-3">
          {LEGEND_ITEMS.map((item) => (
            <span key={item.label} className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
              {item.label}
            </span>
          ))}
        </div>
      </div>

      <button
        onClick={onDownload}
        disabled={downloading}
        className="btn-primary w-full !py-2.5 text-sm"
      >
        <FiDownload className="h-4 w-4" />
        {downloading ? "Preparing PDF..." : "Download AI Summary PDF"}
      </button>

      <div className="flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400">
        <FiShield className="h-3.5 w-3.5 shrink-0 mt-0.5" />
        <p>
          This information is for educational purposes only and does not replace professional
          medical advice.
        </p>
      </div>
    </motion.div>
  );
}
