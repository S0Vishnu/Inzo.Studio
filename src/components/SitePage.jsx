import { useEffect } from "react";
import SiteFooter from "./SiteFooter.jsx";
import SiteHeaderSimple from "./SiteHeaderSimple.jsx";

export default function SitePage({ title, children }) {
  useEffect(() => {
    if (title) {
      document.title = `${title} — INZO. Studio`;
    }
  }, [title]);

  return (
    <div className="page">
      <div className="shell">
        <SiteHeaderSimple />
        {children}
        <SiteFooter />
      </div>
    </div>
  );
}