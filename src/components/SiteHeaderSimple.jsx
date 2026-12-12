import { useState } from "react";
import { Link } from "react-router-dom";
import { primaryNav } from "../siteNav.js";

export default function SiteHeaderSimple() {
  const [menuOpen, setMenuOpen] = useState(false);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="site-header site-header-static">
      <nav className={`nav${menuOpen ? " is-open" : ""}`} aria-label="Primary">
        <Link className="nav-brand" to="/" onClick={closeMenu}>
          <img src="/assets/logo.png" alt="" width="67" height="67" />
          <span className="nav-wordmark">
            <span className="nav-wordmark-bold">INZO.</span>
            <span className="nav-wordmark-soft">Studio</span>
          </span>
        </Link>
        <Link className="nav-mark" to="/" onClick={closeMenu}>
          <img src="/assets/logo.png" alt="" width="36" height="36" />
          <span>INZO.</span>
        </Link>
        <div className="nav-links" id="site-menu">
          {primaryNav.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className={item.cta ? "nav-cta" : undefined}
              onClick={closeMenu}
            >
              {item.label}
            </Link>
          ))}
        </div>
        <button
          type="button"
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="site-menu"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </nav>
    </header>
  );
}