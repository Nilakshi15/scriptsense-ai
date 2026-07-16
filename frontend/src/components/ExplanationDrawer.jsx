import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { FiX, FiInfo, FiAlertCircle, FiHeart, FiUserCheck, FiShield } from "react-icons/fi";
import { getEntityColor, getSeverityBadgeClasses } from "./entityColors.js";

export default function ExplanationDrawer({ entity, onClose }) {
  return (
    <AnimatePresence>
      {entity && (
        <>
          {/* Backdrop for mobile */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-sm lg:hidden"
          />

          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 260 }}
            className="fixed right-0 top-0 z-50 h-full w-full max-w-md overflow-y-auto
              bg-white dark:bg-slate-900 shadow-2xl lg:relative lg:z-0 lg:shadow-none
              lg:border-l lg:border-slate-200 dark:lg:border-slate-800"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b
              border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90
              backdrop-blur px-5 py-4">
              <div className="flex items-center gap-2">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: getEntityColor(entity).hex }}
                />
                <h3 className="text-lg font-bold">{entity.name}</h3>
              </div>
              <button onClick={onClose} aria-label="Close">
                <FiX className="h-5 w-5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200" />
              </button>
            </div>

            <div className="px-5 py-6 space-y-6">
              <div className="flex flex-wrap gap-2">
                <span className="badge bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  {getEntityColor(entity).label}
                </span>
                {entity.severity && (
                  <span className={`badge ${getSeverityBadgeClasses(entity.severity)}`}>
                    {entity.severity.charAt(0).toUpperCase() + entity.severity.slice(1)}
                  </span>
                )}
              </div>

              {(entity.current_value || entity.normal_range) && (
                <div className="glass-card grid grid-cols-2 gap-4 p-4">
                  <div>
                    <p className="text-xs uppercase tracking-wide text-slate-500">Current Value</p>
                    <p className="mt-1 font-bold text-slate-900 dark:text-white">
                      {entity.current_value || "—"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs uppercase tracking-wide text-slate-500">Normal Range</p>
                    <p className="mt-1 font-bold text-slate-900 dark:text-white">
                      {entity.normal_range || "—"}
                    </p>
                  </div>
                </div>
              )}

              <DrawerSection
                icon={FiInfo}
                title="What is it?"
                text={entity.simple_explanation}
              />
              <DrawerSection
                icon={FiHeart}
                title="Why it matters"
                text={entity.why_it_matters}
              />
              <DrawerSection
                icon={FiAlertCircle}
                title="General advice"
                text={entity.general_advice}
              />
              <DrawerSection
                icon={FiUserCheck}
                title="When to consult a doctor"
                text={entity.when_to_consult_doctor}
              />

              <div className="flex items-start gap-2 rounded-xl bg-slate-100 dark:bg-slate-800/60
                p-4 text-xs text-slate-500 dark:text-slate-400">
                <FiShield className="h-4 w-4 shrink-0 mt-0.5" />
                <p>
                  This information is for educational purposes only and does not replace
                  professional medical advice.
                </p>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

function DrawerSection({ icon: Icon, title, text }) {
  if (!text) return null;
  return (
    <div>
      <div className="flex items-center gap-2 mb-1.5">
        <Icon className="h-4 w-4 text-brand-600 dark:text-brand-400" />
        <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">{title}</h4>
      </div>
      <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{text}</p>
    </div>
  );
}
