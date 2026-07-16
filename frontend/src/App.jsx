import React from "react";
import { Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage.jsx";
import UploadPage from "./pages/UploadPage.jsx";
import ReportViewerPage from "./pages/ReportViewerPage.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/upload" element={<UploadPage />} />
      <Route path="/report/:reportId" element={<ReportViewerPage />} />
      <Route
        path="*"
        element={
          <div className="flex min-h-screen flex-col items-center justify-center gap-3">
            <h1 className="text-3xl font-bold">404</h1>
            <p className="text-slate-500">Page not found.</p>
            <a href="/" className="btn-primary mt-2">
              Back to home
            </a>
          </div>
        }
      />
    </Routes>
  );
}
