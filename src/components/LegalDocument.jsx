import { LEGAL_UPDATED } from "../content/legalContent.js";
import Reveal from "./Reveal.jsx";

function renderBody(section) {
  if (!section.email) {
    return <p>{section.body}</p>;
  }

  const parts = section.body.split(section.email);
  if (parts.length === 1) {
    return <p>{section.body}</p>;
  }

  return (
    <p>
      {parts[0]}
      <a href={`mailto:${section.email}`}>{section.email}</a>
      {parts[1]}
    </p>
  );
}

export default function LegalDocument({ title, intro, sections }) {
  return (
    <>
      <Reveal as="section" className="card legal-hero">
        <h1>{title}</h1>
        <p className="legal-updated">
          <span>Last updated:</span> {LEGAL_UPDATED}
        </p>
        <p className="legal-intro">{intro}</p>
      </Reveal>
      <Reveal as="section" className="card legal-body">
        {sections.map((section, index) => (
          <Reveal as="article" className="legal-section" key={section.title} delay={index * 60}>
            <h2>{section.title}</h2>
            {renderBody(section)}
          </Reveal>
        ))}
      </Reveal>
    </>
  );
}