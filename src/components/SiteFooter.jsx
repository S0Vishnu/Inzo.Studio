import PolicyNav from "./PolicyNav.jsx";

export default function SiteFooter() {
  return (
    <>
      <footer className="card site-footer">
        <p className="footer-name">Inzo.Studio</p>
        <p className="footer-copy">
          © 2026 <span>inzo</span>.studio
        </p>
      </footer>
      <PolicyNav />
    </>
  );
}