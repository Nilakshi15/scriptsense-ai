import React from "react";
import { getEntityColor, getSeverityBadgeClasses } from "./entityColors.js";

/**
 * A scrollable list of every detected entity, shown alongside the report
 * viewer. Useful on mobile (where tapping tiny highlights is hard) and as
 * an at-a-glance index of everything found in the report.
 */
export default function FindingsList({ entities, activeId, onSelect }) {
  if (!entities?.length) {
    return (
      <div className="glass-card p-6 text-sm text-slate-500 dark:text-slate-400">
        No entities detected yet.
      </div>
    );
  }

  return (
    <div className="glass-card p-4 max-h-[420px] overflow-y-auto space-y-2">
      <p className="px-2 pb-1 text-xs font-bold uppercase tracking-wide text-slate-500">
        Detected Findings ({entities.length})
      </p>
      {entities.map((entity) => {
        const color = getEntityColor(entity);
        const isActive = activeId === entity.id;
        return (
          <button
            key={entity.id}
            onClick={() => onSelect(entity)}
            className={`flex w-full items-center gap-3 rounded-xl p-3 text-left transition-colors
              ${isActive
                ? "bg-brand-50 dark:bg-brand-900/30 ring-1 ring-brand-400"
                : "hover:bg-slate-100 dark:hover:bg-slate-800/60"}`}
          >
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: color.hex }} />
            <span className="flex-1 min-w-0">
              <span className="block truncate text-sm font-medium">{entity.name}</span>
              {entity.current_value && (
                <span className="block text-xs text-slate-500">{entity.current_value}</span>
              )}
            </span>
            {entity.severity && (
              <span className={`badge shrink-0 ${getSeverityBadgeClasses(entity.severity)}`}>
                {entity.severity}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
