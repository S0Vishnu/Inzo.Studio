import { Link } from "react-router-dom";
import ArrowUpRightIcon from "../components/ArrowUpRightIcon.jsx";
import SitePage from "../components/SitePage.jsx";
import { sitemapPage } from "../content/legalContent.js";

export default function SitemapPage() {
  return (
    <SitePage title="Sitemap">
      <section className="card legal-hero">
        <h1>{sitemapPage.title}</h1>
        <p className="legal-path-label">{sitemapPage.pathLabel}</p>
        <p className="legal-intro">{sitemapPage.intro}</p>
      </section>
      <section className="card legal-body sitemap-body">
        {sitemapPage.groups.map((group) => (
          <div className="sitemap-group" key={group.title}>
            <h2 className="sitemap-group-title">
              {group.title}
              <span className="sitemap-slash" aria-hidden="true">
                /
              </span>
            </h2>
            <ul className="sitemap-list">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link className="sitemap-link" to={link.href}>
                    <span className="sitemap-link-text">
                      <span className="sitemap-link-title">{link.title}</span>
                      <span className="sitemap-link-path">{link.path}</span>
                    </span>
                    <ArrowUpRightIcon className="sitemap-link-icon" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
    </SitePage>
  );
}