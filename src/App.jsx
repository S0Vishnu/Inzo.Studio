import { useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Landing from "./pages/Landing.jsx";
import AdminLogin from "./pages/AdminLogin.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import TermsOfUsePage from "./pages/TermsOfUsePage.jsx";
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage.jsx";
import SitemapPage from "./pages/SitemapPage.jsx";
import ScrollToHash from "./components/ScrollToHash.jsx";

const SITE_TITLE = "INZO.Studio";

export default function App() {
  const { pathname } = useLocation();

  useEffect(() => {
    document.title = SITE_TITLE;
  }, [pathname]);

  return (
    <>
      <ScrollToHash />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/terms-of-use" element={<TermsOfUsePage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/sitemap" element={<SitemapPage />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
