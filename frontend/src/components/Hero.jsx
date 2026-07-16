import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { FiArrowRight, FiShield, FiZap } from "react-icons/fi";

export default function Hero() {
  const navigate = useNavigate();

  return (
    <section id="hero" className="relative overflow-hidden px-6 pt-20 pb-28 md:pt-28 md:pb-36">
      {/* Decorative gradient blobs */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-32 -left-20 h-96 w-96 rounded-full bg-brand-400/30
          blur-3xl animate-float" />
        <div className="absolute top-40 -right-20 h-96 w-96 rounded-full bg-purple-400/20
          blur-3xl animate-float" style={{ animationDelay: "2s" }} />
      </div>

      <div className="mx-auto max-w-4xl text-center">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="badge mx-auto mb-6 border border-brand-200 dark:border-brand-800 bg-brand-50
            dark:bg-brand-900/40 text-brand-700 dark:text-brand-300"
        >
          <FiZap className="h-3.5 w-3.5" /> AI-Powered Health Literacy
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight"
        >
          Understand your{" "}
          <span className="bg-gradient-to-r from-brand-600 via-purple-500 to-brand-400
            bg-clip-text text-transparent">
            medical reports
          </span>{" "}
          in plain language
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mx-auto mt-6 max-w-2xl text-lg text-slate-600 dark:text-slate-300"
        >
          Upload a lab report as a PDF or photo. ScriptSense highlights every biomarker,
          condition, and medicine directly on your document and explains each one simply —
          no medical degree required.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <button onClick={() => navigate("/upload")} className="btn-primary text-base">
            Upload Your Report <FiArrowRight className="h-4 w-4" />
          </button>
          <a href="#about" className="btn-secondary text-base">
            How it works
          </a>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-500
            dark:text-slate-400"
        >
          <FiShield className="h-4 w-4" />
          Educational only — never a diagnosis or prescription
        </motion.div>
      </div>
    </section>
  );
}
