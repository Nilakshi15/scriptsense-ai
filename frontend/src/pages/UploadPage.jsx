import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { FiArrowRight, FiAlertTriangle } from "react-icons/fi";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import UploadBox from "../components/UploadBox.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import { uploadReport, runOcr, analyzeReport } from "../api/axiosClient.js";

const STAGES = {
  IDLE: "idle",
  UPLOADING: "uploading",
  OCR: "ocr",
  ANALYZING: "analyzing",
  ERROR: "error",
};

const STAGE_LABELS = {
  [STAGES.UPLOADING]: "Uploading your report...",
  [STAGES.OCR]: "Extracting text from your report...",
  [STAGES.ANALYZING]: "Analyzing with AI — identifying biomarkers, conditions & medicines...",
};

export default function UploadPage() {
  const [file, setFile] = useState(null);
  const [stage, setStage] = useState(STAGES.IDLE);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const isProcessing = [STAGES.UPLOADING, STAGES.OCR, STAGES.ANALYZING].includes(stage);

  const handleAnalyze = async () => {
    if (!file) return;
    setError("");
    try {
      setStage(STAGES.UPLOADING);
      const uploadResult = await uploadReport(file, setProgress);

      setStage(STAGES.OCR);
      await runOcr(uploadResult.report_id);

      setStage(STAGES.ANALYZING);
      await analyzeReport(uploadResult.report_id);

      navigate(`/report/${uploadResult.report_id}`);
    } catch (err) {
      setStage(STAGES.ERROR);
      setError(err.message || "Something went wrong while processing your report.");
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 px-6 py-16">
        <div className="mx-auto max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-10"
          >
            <h1 className="section-heading">Upload Your Medical Report</h1>
            <p className="mt-3 text-slate-600 dark:text-slate-300">
              We'll extract the text, identify key medical terms, and explain them simply.
            </p>
          </motion.div>

          <div className="glass-card p-6 md:p-8 space-y-6">
            <UploadBox
              onFileSelected={setFile}
              uploadProgress={stage === STAGES.UPLOADING ? progress : null}
              disabled={isProcessing}
            />

            {error && (
              <div className="flex items-start gap-2 rounded-xl bg-red-50 dark:bg-red-900/20
                p-4 text-sm text-red-700 dark:text-red-300">
                <FiAlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <p>{error}</p>
              </div>
            )}

            {isProcessing ? (
              <LoadingSpinner label={STAGE_LABELS[stage]} size="lg" />
            ) : (
              <button
                onClick={handleAnalyze}
                disabled={!file}
                className="btn-primary w-full text-base"
              >
                Analyze My Report <FiArrowRight className="h-4 w-4" />
              </button>
            )}

            <p className="text-center text-xs text-slate-500 dark:text-slate-400">
              Educational use only. Your report is processed to generate explanations and is
              never used to diagnose or prescribe.
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
