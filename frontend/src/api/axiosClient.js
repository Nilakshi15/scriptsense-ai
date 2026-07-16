import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000, // OCR + AI analysis can take a while
});

// --- Centralised error normalisation so components get a clean message ---
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.detail ||
      error.message ||
      "Something went wrong. Please try again.";
    return Promise.reject(new Error(message));
  }
);

export const uploadReport = async (file, onProgress) => {
  const formData = new FormData();
  formData.append("file", file);
  const { data } = await apiClient.post("/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: (evt) => {
      if (onProgress && evt.total) {
        onProgress(Math.round((evt.loaded * 100) / evt.total));
      }
    },
  });
  return data;
};

export const runOcr = async (reportId) => {
  const { data } = await apiClient.post(`/ocr/${reportId}`);
  return data;
};

export const analyzeReport = async (reportId) => {
  const { data } = await apiClient.post(`/analyze/${reportId}`);
  return data;
};

export const getReport = async (reportId) => {
  const { data } = await apiClient.get(`/report/${reportId}`);
  return data;
};

export const getReportPages = async (reportId) => {
  const { data } = await apiClient.get(`/report/${reportId}/pages`);
  return data;
};

export const getReportFileUrl = (reportId) => `${API_BASE_URL}/report/${reportId}/file`;

export const downloadSummaryPdf = async (reportId) => {
  const response = await apiClient.post(`/download/${reportId}`, null, {
    responseType: "blob",
  });
  return response.data;
};

export default apiClient;
