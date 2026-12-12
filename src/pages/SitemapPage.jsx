import { Link } from "react-router-dom";
import ArrowUpRightIcon from "../components/ArrowUpRightIcon.jsx";
import Reveal from "../components/Reveal.jsx";
import SitePage from "../components/SitePage.jsx";
import { sitemapPage } from "../content/legalContent.js";

export default function SitemapPage() {
  return (
    <SitePage title="Sitemap">
      <Reveal as="section" className="card legal-hero">
        <h1>{sitemapPage.title}</h1>
        <p className="legal-path-label">{sitemapPage.pathLabel}</p>
        <p className="legal-intro">{sitemapPage.intro}</p>
      </Reveal>
      <Reveal as="section" className="card legal-body sitemap-body">
        {sitemapPage.groups.map((group, groupIndex) => (
          <Reveal className="sitemap-group" key={group.title} delay={groupIndex * 80}>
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
          </Reveal>
        ))}
      </Reveal>
    </SitePage>
  );
}