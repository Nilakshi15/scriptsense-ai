/**
 * entityColors.js
 * ----------------
 * Single source of truth for the color-coding used across the highlight
 * overlay, the explanation drawer, and badges:
 *   🔴 Abnormal biomarkers   🟢 Normal biomarkers
 *   🟠 Diseases              🟣 Medicines
 */

export function getEntityColor(entity) {
  if (!entity) return { hex: "#6b7280", tw: "bg-slate-500", label: "Unknown" };

  const category = (entity.category || "").toLowerCase();

  if (category === "disease") {
    return { hex: "#f97316", tw: "bg-orange-500", ring: "ring-orange-400", label: "Condition" };
  }
  if (category === "medicine") {
    return { hex: "#a855f7", tw: "bg-purple-500", ring: "ring-purple-400", label: "Medicine" };
  }
  // biomarker
  if (entity.is_abnormal) {
    return { hex: "#ef4444", tw: "bg-red-500", ring: "ring-red-400", label: "Abnormal" };
  }
  return { hex: "#22c55e", tw: "bg-green-500", ring: "ring-green-400", label: "Normal" };
}

export const LEGEND_ITEMS = [
  { label: "Abnormal Biomarker", color: "#ef4444" },
  { label: "Normal Biomarker", color: "#22c55e" },
  { label: "Disease / Condition", color: "#f97316" },
  { label: "Medicine", color: "#a855f7" },
];

export function getSeverityBadgeClasses(severity) {
  switch ((severity || "").toLowerCase()) {
    case "severe":
      return "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300";
    case "moderate":
      return "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300";
    case "mild":
      return "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300";
    default:
      return "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300";
  }
}
