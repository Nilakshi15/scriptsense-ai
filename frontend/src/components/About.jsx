import React from "react";
import { motion } from "framer-motion";
import { FiUpload, FiEye, FiMessageCircle, FiDownload } from "react-icons/fi";

const STEPS = [
  {
    icon: FiUpload,
    title: "Upload",
    desc: "Drop in your lab report as a PDF, JPG, or PNG — straight from your phone or clinic portal.",
  },
  {
    icon: FiEye,
    title: "AI Reads It",
    desc: "OCR extracts the text and Gemini identifies biomarkers, conditions, and medicines mentioned.",
  },
  {
    icon: FiMessageCircle,
    title: "Explore & Understand",
    desc: "Click any highlighted term on your original report to see a simple, jargon-free explanation.",
  },
  {
    icon: FiDownload,
    title: "Download Summary",
    desc: "Get a clean PDF summary to keep, share, or bring to your next doctor's appointment.",
  },
];

export default function About() {
  return (
    <section id="about" className="px-6 py-24 bg-slate-100/60 dark:bg-slate-900/40">
      <div className="mx-auto max-w-6xl">
        <div className="text-center mb-16">
          <h2 className="section-heading">How ScriptSense Works</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            From confusing lab printout to plain-language clarity in four simple steps.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="glass-card p-6 flex flex-col items-start gap-4"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl
                bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg
                shadow-brand-600/20">
                <step.icon className="h-6 w-6" />
              </div>
              <div>
                <span className="text-xs font-bold text-brand-600 dark:text-brand-400">
                  STEP {i + 1}
                </span>
                <h3 className="mt-1 text-lg font-bold">{step.title}</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{step.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
