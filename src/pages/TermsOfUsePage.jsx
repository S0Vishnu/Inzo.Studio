import LegalDocument from "../components/LegalDocument.jsx";
import SitePage from "../components/SitePage.jsx";
import { termsOfUse } from "../content/legalContent.js";

export default function TermsOfUsePage() {
  return (
    <SitePage title="Terms of Use">
      <LegalDocument {...termsOfUse} />
    </SitePage>
  );
}