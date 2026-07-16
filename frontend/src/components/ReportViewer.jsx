import React, { useEffect, useRef, useState } from "react";
import { Document, Page, pdfjs } from "react-pdf";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";
import { FiZoomIn, FiZoomOut, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import HighlightOverlay from "./HighlightOverlay.jsx";
import LoadingSpinner from "./LoadingSpinner.jsx";

// Serve the pdf.js worker from a CDN matching the installed version, so no
// bundler-specific worker config is needed.
pdfjs.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

/**
 * Renders the ORIGINAL uploaded report (PDF or image) with colored,
 * clickable highlight overlays for each detected medical entity.
 *
 * Props:
 *  - fileUrl: string, the /report/{id}/file endpoint
 *  - fileType: "pdf" | "image"
 *  - pageDimensions: { pages: [{width,height}], words: [...] } from backend
 *  - entities: array of MedicalEntity (with .position)
 *  - activeId / onSelect: highlight selection state
 */
export default function ReportViewer({ fileUrl, fileType, pageDimensions, entities, activeId, onSelect }) {
  const [numPages, setNumPages] = useState(fileType === "image" ? 1 : null);
  const [pageIndex, setPageIndex] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [renderedWidth, setRenderedWidth] = useState(0);
  const containerRef = useRef(null);

  const pageMeta = pageDimensions?.pages?.[pageIndex];
  const naturalWidth = pageMeta?.width || 800;
  const scale = renderedWidth ? renderedWidth / naturalWidth : 1;

  useEffect(() => {
    const updateWidth = () => {
      if (containerRef.current) {
        setRenderedWidth(containerRef.current.clientWidth * zoom);
      }
    };
    updateWidth();
    window.addEventListener("resize", updateWidth);
    return () => window.removeEventListener("resize", updateWidth);
  }, [zoom, pageIndex]);

  return (
    <div className="glass-card p-4 md:p-6">
      {/* Toolbar */}
      <div className="mb-4 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setZoom((z) => Math.max(0.5, z - 0.15))}
            className="rounded-lg border border-slate-300 dark:border-slate-700 p-2
              hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Zoom out"
          >
            <FiZoomOut className="h-4 w-4" />
          </button>
          <span className="text-xs font-medium w-12 text-center">{Math.round(zoom * 100)}%</span>
          <button
            onClick={() => setZoom((z) => Math.min(2.5, z + 0.15))}
            className="rounded-lg border border-slate-300 dark:border-slate-700 p-2
              hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Zoom in"
          >
            <FiZoomIn className="h-4 w-4" />
          </button>
        </div>

        {fileType === "pdf" && numPages > 1 && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
              disabled={pageIndex === 0}
              className="rounded-lg border border-slate-300 dark:border-slate-700 p-2
                disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <FiChevronLeft className="h-4 w-4" />
            </button>
            <span className="text-xs font-medium">
              Page {pageIndex + 1} of {numPages}
            </span>
            <button
              onClick={() => setPageIndex((p) => Math.min(numPages - 1, p + 1))}
              disabled={pageIndex === numPages - 1}
              className="rounded-lg border border-slate-300 dark:border-slate-700 p-2
                disabled:opacity-40 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <FiChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {/* Document / Image render area */}
      <div ref={containerRef} className="relative mx-auto w-full overflow-auto rounded-xl
        bg-slate-100 dark:bg-slate-950/50">
        <div className="relative inline-block">
          {fileType === "pdf" ? (
            <Document
              file={fileUrl}
              onLoadSuccess={({ numPages: n }) => setNumPages(n)}
              loading={<LoadingSpinner label="Rendering document..." />}
              error={
                <p className="p-8 text-center text-sm text-red-500">
                  Could not render the PDF. Try downloading it instead.
                </p>
              }
            >
              <Page
                pageNumber={pageIndex + 1}
                width={renderedWidth || undefined}
                renderAnnotationLayer={false}
                renderTextLayer={false}
              />
            </Document>
          ) : (
            <img
              src={fileUrl}
              alt="Uploaded medical report"
              style={{ width: renderedWidth || "100%" }}
              className="block"
            />
          )}

          <HighlightOverlay
            entities={entities}
            scale={scale}
            activeId={activeId}
            onSelect={onSelect}
            pageIndex={pageIndex}
          />
        </div>
      </div>

      <p className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">
        Tap a colored highlight to see a simple explanation.
      </p>
    </div>
  );
}
