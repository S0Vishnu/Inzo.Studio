import SiteFooter from "./SiteFooter.jsx";
import SiteHeaderSimple from "./SiteHeaderSimple.jsx";

export default function SitePage({ children }) {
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