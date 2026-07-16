import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { FiArrowLeft, FiAlertTriangle } from "react-icons/fi";
import Navbar from "../components/Navbar.jsx";
import Footer from "../components/Footer.jsx";
import ReportViewer from "../components/ReportViewer.jsx";
import ExplanationDrawer from "../components/ExplanationDrawer.jsx";
import SummaryCard from "../components/SummaryCard.jsx";
import FindingsList from "../components/FindingsList.jsx";
import LoadingSpinner from "../components/LoadingSpinner.jsx";
import {
  getReport,
  getReportPages,
  getReportFileUrl,
  downloadSummaryPdf,
} from "../api/axiosClient.js";

export default function ReportViewerPage() {
  const { reportId } = useParams();
  const [report, setReport] = useState(null);
  const [pageDimensions, setPageDimensions] = useState(null);
  const [activeEntity, setActiveEntity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        setLoading(true);
        const [reportData, pagesData] = await Promise.all([
          getReport(reportId),
          getReportPages(reportId),
        ]);
        if (!cancelled) {
          setReport(reportData);
          setPageDimensions(pagesData);
        }
      } catch (err) {
        if (!cancelled) setError(err.message || "Failed to load report.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [reportId]);

  const handleDownload = async () => {
    try {
      setDownloading(true);
      const blob = await downloadSummaryPdf(reportId);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `ScriptSense_Summary_${reportId}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || "Failed to download summary PDF.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 px-4 md:px-6 py-10">
        <div className="mx-auto max-w-7xl">
          <Link
            to="/upload"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium
              text-slate-600 dark:text-slate-300 hover:text-brand-600"
          >
            <FiArrowLeft className="h-4 w-4" /> Upload another report
          </Link>

          {loading && <LoadingSpinner label="Loading your report..." size="lg" />}

          {error && !loading && (
            <div className="glass-card mx-auto max-w-lg flex items-start gap-3 p-6 text-sm
              text-red-600 dark:text-red-400">
              <FiAlertTriangle className="h-5 w-5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          {report && !loading && !error && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <ReportViewer
                  fileUrl={getReportFileUrl(reportId)}
                  fileType={report.file_type}
                  pageDimensions={pageDimensions}
                  entities={report.entities}
                  activeId={activeEntity?.id}
                  onSelect={setActiveEntity}
                />
              </div>

              <div className="space-y-6">
                <SummaryCard
                  report={report}
                  onDownload={handleDownload}
                  downloading={downloading}
                />
                <FindingsList
                  entities={report.entities}
                  activeId={activeEntity?.id}
                  onSelect={setActiveEntity}
                />
              </div>
            </div>
          )}
        </div>
      </main>
      <ExplanationDrawer entity={activeEntity} onClose={() => setActiveEntity(null)} />
      <Footer />
    </div>
  );
}
