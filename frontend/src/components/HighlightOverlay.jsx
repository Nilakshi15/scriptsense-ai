import React from "react";
import { motion } from "framer-motion";
import { getEntityColor } from "./entityColors.js";

/**
 * Renders absolutely-positioned, clickable highlight boxes on top of a
 * rendered PDF page or image. Coordinates in `entity.position` are in the
 * original document's coordinate space (points for PDF, pixels for images);
 * `scale` converts them to on-screen pixels for the current render size.
 */
export default function HighlightOverlay({ entities, scale, activeId, onSelect, pageIndex }) {
  const pageEntities = entities.filter(
    (e) => e.position && (e.position.page ?? 0) === pageIndex
  );

  return (
    <div className="absolute inset-0 pointer-events-none">
      {pageEntities.map((entity) => {
        const { x, y, width, height } = entity.position;
        const color = getEntityColor(entity);
        const isActive = activeId === entity.id;

        return (
          <motion.button
            key={entity.id}
            type="button"
            onClick={() => onSelect(entity)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            whileHover={{ scale: 1.03 }}
            className="pointer-events-auto absolute cursor-pointer rounded-sm transition-shadow"
            style={{
              left: x * scale,
              top: y * scale,
              width: Math.max(width * scale, 10),
              height: Math.max(height * scale, 10),
              backgroundColor: `${color.hex}33`,
              border: `2px solid ${color.hex}`,
              boxShadow: isActive ? `0 0 0 3px ${color.hex}55` : "none",
            }}
            aria-label={`${entity.name} highlight`}
            title={entity.name}
          />
        );
      })}
    </div>
  );
}
