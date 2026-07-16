import React, { useCallback, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiUploadCloud, FiFile, FiImage, FiX } from "react-icons/fi";

const ACCEPTED_TYPES = [".pdf", ".jpg", ".jpeg", ".png"];
const MAX_SIZE_MB = 15;

export default function UploadBox({ onFileSelected, uploadProgress = null, disabled = false }) {
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const validateAndSet = useCallback(
    (selected) => {
      if (!selected) return;
      const ext = "." + selected.name.split(".").pop().toLowerCase();
      if (!ACCEPTED_TYPES.includes(ext)) {
        setError(`Unsupported file type. Please upload ${ACCEPTED_TYPES.join(", ")}`);
        return;
      }
      if (selected.size > MAX_SIZE_MB * 1024 * 1024) {
        setError(`File too large. Max size is ${MAX_SIZE_MB}MB.`);
        return;
      }
      setError("");
      setFile(selected);
      onFileSelected(selected);
    },
    [onFileSelected]
  );

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    if (disabled) return;
    validateAndSet(e.dataTransfer.files?.[0]);
  };

  const clearFile = () => {
    setFile(null);
    setError("");
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="w-full">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={handleDrop}
        onClick={() => !disabled && inputRef.current?.click()}
        className={`relative flex flex-col items-center justify-center gap-4 rounded-2xl
          border-2 border-dashed p-10 text-center transition-all duration-200 cursor-pointer
          ${dragActive
            ? "border-brand-500 bg-brand-50 dark:bg-brand-900/20 scale-[1.01]"
            : "border-slate-300 dark:border-slate-700 bg-white/50 dark:bg-slate-900/40"}
          ${disabled ? "opacity-60 pointer-events-none" : "hover:border-brand-400"}
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED_TYPES.join(",")}
          className="hidden"
          onChange={(e) => validateAndSet(e.target.files?.[0])}
        />

        <motion.div
          animate={{ y: dragActive ? -6 : 0 }}
          className="flex h-16 w-16 items-center justify-center rounded-2xl
            bg-gradient-to-br from-brand-500 to-brand-700 text-white shadow-lg
            shadow-brand-600/30"
        >
          <FiUploadCloud className="h-8 w-8" />
        </motion.div>

        <div>
          <p className="font-semibold text-slate-800 dark:text-slate-100">
            Drag & drop your report here, or{" "}
            <span className="text-brand-600 dark:text-brand-400 underline">browse</span>
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Supports PDF, JPG, PNG — up to {MAX_SIZE_MB}MB
          </p>
        </div>
      </div>

      {error && (
        <p className="mt-3 text-sm font-medium text-red-600 dark:text-red-400">{error}</p>
      )}

      <AnimatePresence>
        {file && !error && (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mt-4 glass-card flex items-center gap-3 p-4"
          >
            {file.type === "application/pdf" ? (
              <FiFile className="h-6 w-6 text-brand-600 shrink-0" />
            ) : (
              <FiImage className="h-6 w-6 text-brand-600 shrink-0" />
            )}
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm font-medium">{file.name}</p>
              <p className="text-xs text-slate-500">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
              {uploadProgress !== null && (
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                  <motion.div
                    className="h-full bg-brand-600"
                    initial={{ width: 0 }}
                    animate={{ width: `${uploadProgress}%` }}
                  />
                </div>
              )}
            </div>
            {!disabled && (
              <button onClick={clearFile} aria-label="Remove file">
                <FiX className="h-5 w-5 text-slate-400 hover:text-red-500" />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
