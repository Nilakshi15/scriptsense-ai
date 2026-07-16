import React from "react";
import { motion } from "framer-motion";
import {
  FiTarget,
  FiLayers,
  FiMoon,
  FiFileText,
  FiLock,
  FiCpu,
} from "react-icons/fi";

const FEATURES = [
  {
    icon: FiTarget,
    title: "On-Document Highlighting",
    desc: "See color-coded highlights directly on your original report — not a stripped-down text dump.",
  },
  {
    icon: FiCpu,
    title: "Gemini-Powered Analysis",
    desc: "Structured extraction of biomarkers, diseases, and medicines with severity classification.",
  },
  {
    icon: FiLayers,
    title: "Interactive Drawer",
    desc: "Tap any highlight to open a detail panel: what it is, why it matters, and when to see a doctor.",
  },
  {
    icon: FiFileText,
    title: "Downloadable Summary",
    desc: "Export a polished, shareable PDF summary of your entire report in one click.",
  },
  {
    icon: FiMoon,
    title: "Dark & Light Mode",
    desc: "A polished, glassmorphic dashboard that looks great day or night.",
  },
  {
    icon: FiLock,
    title: "Strictly Educational",
    desc: "Every explanation is guardrailed — no diagnoses, no prescriptions, ever.",
  },
];

export default function Features() {
  return (
    <section id="features" className="px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <div className="text-center mb-16">
          <h2 className="section-heading">Built for Clarity</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
            Everything you need to actually understand what's in your report.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              whileHover={{ y: -4 }}
              className="glass-card p-6 hover:shadow-xl transition-shadow duration-300"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-lg
                bg-brand-100 dark:bg-brand-900/50 text-brand-600 dark:text-brand-400 mb-4">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-bold mb-2">{f.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
