import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import AcademicsPage from "./pages/AcademicsPage";
import CertificatePage from "./pages/CertificatePage";
import DashboardPage from "./pages/DashboardPage";
import GithubPage from "./pages/GithubPage";
import JobReadinessPage from "./pages/JobReadinessPage";
import LinkedInPage from "./pages/LinkedInPage";
import LoginPage from "./pages/LoginPage";
import PlatformPage from "./pages/PlatformPage";
import ResumePage from "./pages/ResumePage";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/academics"
        element={
          <ProtectedRoute>
            <AcademicsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/resume"
        element={
          <ProtectedRoute>
            <ResumePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/certificate"
        element={
          <ProtectedRoute>
            <CertificatePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/github"
        element={
          <ProtectedRoute>
            <GithubPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/linkedin"
        element={
          <ProtectedRoute>
            <LinkedInPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/platform"
        element={
          <ProtectedRoute>
            <PlatformPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/job-readiness"
        element={<Navigate to="/academics" state={{ activeTab: "readiness" }} replace />}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
